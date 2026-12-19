package se.minklocka.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.media.AudioManager;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;
import android.view.KeyEvent;

import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Håller kontakten med klockan i bakgrunden och gör klockans musikknappar till telefonens medieknappar.
 * Första versionen lyssnar bara. Det enda den skickar till klockan är hälsningen och bindningen, samma som webbsidan.
 */
@SuppressWarnings({"MissingPermission", "deprecation"})
public class WatchService extends Service {
    static final UUID SVC = UUID.fromString("4cdabaa0-2cea-c0c1-b38d-a0481ae60a97");
    static final UUID CH_W = UUID.fromString("4cdabaa1-2cea-c0c1-b38d-a0481ae60a97");
    static final UUID CH_N = UUID.fromString("4cdabaa2-2cea-c0c1-b38d-a0481ae60a97");
    static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    static final String PREFS = "minklocka", KEY = "nyckel", ADDR = "adress", ACTION_STOP = "se.minklocka.app.STOPPA", ACTION_WAKE = "se.minklocka.app.VAKNA";
    static final String CHANNEL = "klocka";
    static final String WATCH_NAME = "TRIARENALI1";

    // Läget visas i appens fönster. Allt ligger bara i minnet.
    static volatile String status = "Inte startad";
    static volatile boolean running = false;
    static volatile Runnable listener;
    static final List<String> LOG = Collections.synchronizedList(new ArrayList<String>());

    /** Appens fönster (webbsidan) kopplar in sig här och får allt klockan skickar. Anropas alltid på huvudtråden. */
    interface Web {
        void rx(byte[] v);

        void state(boolean on);

        void line(String s);

        void done(int id, boolean ok);
    }

    static volatile WatchService instance;
    static volatile Web web;
    static volatile boolean readyNow = false;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    /** En bit att skriva till klockan. id är satt på sista biten av något webbsidan bett om, så att den får kvitto. */
    private static final class Part {
        final byte[] b;
        final int id;

        Part(byte[] b, int id) {
            this.b = b;
            this.id = id;
        }
    }

    private final Handler h = new Handler(Looper.getMainLooper());
    private BluetoothGatt gatt;
    private BluetoothGattCharacteristic chW, chN;
    private BluetoothLeScanner scanner;
    private boolean scanning, ready, writing, discoverStarted;
    private int mtu = 23, seq = 0x0500, generation = 0;
    private byte[] rx = new byte[0];
    private final ArrayDeque<Part> queue = new ArrayDeque<>();
    private Part flying;
    private int pumpTries = 0;

    // ---------- hjälp ----------
    /** Startar kontakten med klockan om den inte redan går, utom när användaren själv har stoppat den. */
    static void kick(Context c, String why) {
        try {
            if (running) return;
            SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            if (p.getBoolean("stoppad", false) || !p.contains(ADDR)) return;
            if (c.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) return;
            c.startForegroundService(new Intent(c, WatchService.class));
            log("Startar kontakten med klockan (" + why + ")");
        } catch (Exception e) {
            log("Kunde inte starta kontakten (" + why + "): " + e.getMessage());
        }
    }

    static void log(String s) {
        String line = new SimpleDateFormat("HH:mm:ss", Locale.ROOT).format(new Date()) + "  " + s;
        synchronized (LOG) {
            LOG.add(line);
            while (LOG.size() > 200) LOG.remove(0);
        }
        Runnable r = listener;
        if (r != null) r.run();
        MAIN.post(() -> {
            Web w = web;
            if (w != null) w.line(s);
        });
    }

    private void setReady(boolean on) {
        if (on) downSince = 0; else if (downSince == 0) downSince = SystemClock.uptimeMillis();
        ready = on;
        readyNow = on;
        Web w = web;
        if (w != null) w.state(on);
    }

    /** Tömmer kön. Det webbsidan väntade på får besked om att det inte gick. */
    private void dropQueue() {
        Web w = web;
        if (flying != null && flying.id > 0 && w != null) w.done(flying.id, false);
        flying = null;
        for (Part q : queue) if (q.id > 0 && w != null) w.done(q.id, false);
        queue.clear();
        writing = false;
        pumpTries = 0;
    }

    private void setStatus(String s) {
        status = s;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null && running) nm.notify(1, notification(s));
        Runnable r = listener;
        if (r != null) r.run();
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static byte[] hexToBytes(String s) {
        byte[] b = new byte[s.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(s.substring(i * 2, i * 2 + 2), 16);
        return b;
    }

    static String hex(byte[] b) {
        StringBuilder sb = new StringBuilder();
        for (byte x : b) sb.append(String.format(Locale.ROOT, "%02x ", x & 255));
        return sb.toString().trim();
    }

    static int crc16(byte[] p) {
        int c = 0xFFFF;
        for (byte b : p) {
            c ^= (b & 255) << 8;
            for (int i = 0; i < 8; i++) c = (c & 0x8000) != 0 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
        }
        return c;
    }

    /** Samma ram som webbsidan bygger: BA 21, längd, CRC16 över innehållet, löpnummer, och sedan innehållet. */
    static byte[] frame(int cmd, int key, byte[] data, int seq) {
        int n = data == null ? 0 : data.length;
        byte[] p = new byte[5 + n];
        p[0] = (byte) cmd;
        p[1] = (byte) (n > 0 ? 1 : 0);
        p[2] = (byte) key;
        p[3] = (byte) (n >> 8);
        p[4] = (byte) n;
        if (n > 0) System.arraycopy(data, 0, p, 5, n);
        int c = crc16(p);
        byte[] f = new byte[8 + p.length];
        f[0] = (byte) 0xBA;
        f[1] = 0x21;
        f[2] = (byte) (p.length >> 8);
        f[3] = (byte) p.length;
        f[4] = (byte) (c >> 8);
        f[5] = (byte) c;
        f[6] = (byte) seq;
        f[7] = (byte) (seq >> 8);
        System.arraycopy(p, 0, f, 8, p.length);
        return f;
    }

    // ---------- tjänstens liv ----------
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            prefs().edit().putBoolean("stoppad", true).apply();   // användaren kopplade bort: starta inte av sig själv
            cancelWake();
            stopSelf();
            return START_NOT_STICKY;
        }
        NotificationManager nm = getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Kontakt med klockan", NotificationManager.IMPORTANCE_LOW);
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
        try {
            startForeground(1, notification(running && status != null ? status : "Startar…"), ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);
        } catch (Exception e) {
            log("Kunde inte starta i bakgrunden: " + e.getMessage());
            status = "Kunde inte starta. Ge appen lov att använda Bluetooth";
            stopSelf();
            return START_NOT_STICKY;
        }
        if (intent != null && ACTION_WAKE.equals(intent.getAction()) && !running && prefs().getBoolean("stoppad", false)) {
            stopSelf();   // användaren har kopplat bort klockan: larmet ska inte starta något
            return START_NOT_STICKY;
        }
        instance = this;
        if (!running) {
            running = true;
            log("Startar");
            try {
                android.content.IntentFilter f = new android.content.IntentFilter(BluetoothAdapter.ACTION_STATE_CHANGED);
                registerReceiver(btState, f, Context.RECEIVER_NOT_EXPORTED);
                registerReceiver(lowBatt, new android.content.IntentFilter(Intent.ACTION_BATTERY_LOW), Context.RECEIVER_NOT_EXPORTED);
                btReg = true;
            } catch (Exception e) {
                log("Kunde inte lyssna på Bluetooth: " + e.getMessage());
            }
            begin();
            h.postDelayed(brightTick, 60 * 1000);
            h.postDelayed(watchdog, 30 * 1000);
        } else {
            h.post(this::unstick);   // väckt av larmet: kolla att kontakten inte fastnat
        }
        wakeAlarm();
        return START_STICKY;
    }

    /** Sveps appen bort ur listan över öppna appar startar kontakten med klockan om efter en sekund. */
    @Override
    public void onTaskRemoved(Intent root) {
        if (running) {
            try {
                android.app.AlarmManager am = getSystemService(android.app.AlarmManager.class);
                PendingIntent pi = PendingIntent.getForegroundService(this, 3, new Intent(this, WatchService.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                am.setExactAndAllowWhileIdle(android.app.AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 1000, pi);
            } catch (Exception e) {
                log("Kunde inte boka omstart: " + e.getMessage());
            }
        }
        super.onTaskRemoved(root);
    }

    private boolean btReg = false;
    private final android.content.BroadcastReceiver lowBatt = new android.content.BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            Smart.phoneBatteryLow(c);
        }
    };
    /** Slås Bluetooth på igen ansluter appen direkt, i stället för att vänta på nästa försök. */
    private final android.content.BroadcastReceiver btState = new android.content.BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            int st = i.getIntExtra(BluetoothAdapter.EXTRA_STATE, -1);
            h.post(() -> {
                if (!running) return;
                if (st == BluetoothAdapter.STATE_ON) {
                    log("Bluetooth på, ansluter");
                    generation++;
                    h.postDelayed(() -> { if (running) begin(); }, 1500);
                } else if (st == BluetoothAdapter.STATE_OFF) {
                    stopScan();
                    closeGatt();
                    setStatus("Slå på Bluetooth");
                }
            });
        }
    };

    @Override
    public void onDestroy() {
        if (btReg) {
            try { unregisterReceiver(btState); } catch (Exception ignored) { }
            try { unregisterReceiver(lowBatt); } catch (Exception ignored) { }
            btReg = false;
        }
        running = false;
        instance = null;
        generation++;
        h.removeCallbacksAndMessages(null);
        stopScan();
        closeGatt();
        status = "Stoppad";
        log("Stoppad");
        super.onDestroy();
    }

    private Notification notification(String text) {
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, WatchService.class).setAction(ACTION_STOP), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
                .setContentTitle("Min klocka")
                .setContentText(text)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setContentIntent(open)
                .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon) null, "Stoppa", stop).build())
                .build();
    }

    // ---------- hitta och ansluta ----------
    private boolean isWatch(BluetoothDevice d) {
        try {
            String n = d.getName();
            return n != null && n.startsWith("TRIARENA");
        } catch (SecurityException e) {
            return false;
        }
    }

    private void later(long ms) {
        final int gen = generation;
        h.postDelayed(() -> {
            if (running && gen == generation) begin();
        }, ms);
    }

    private void begin() {
        if (!running) return;
        generation++;
        if (checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            setStatus("Appen saknar lov att använda Bluetooth");
            return;
        }
        BluetoothManager bm = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        BluetoothAdapter ad = bm == null ? null : bm.getAdapter();
        if (ad == null || !ad.isEnabled()) {
            setStatus("Slå på Bluetooth");
            later(10000);
            return;
        }
        BluetoothDevice dev = null;
        // Är klockan redan ansluten till telefonen (till exempel av webbsidan i Chrome) går det att dela den kontakten.
        for (BluetoothDevice d : bm.getConnectedDevices(BluetoothProfile.GATT)) if (isWatch(d)) dev = d;
        if (dev == null) for (BluetoothDevice d : ad.getBondedDevices()) if (isWatch(d)) dev = d;
        String saved = prefs().getString(ADDR, null);
        if (dev == null && saved != null && BluetoothAdapter.checkBluetoothAddress(saved)) dev = ad.getRemoteDevice(saved);
        if (dev != null) {
            // Först en direkt anslutning (tar några sekunder). autoConnect väntar på telefonens långsamma bakgrundssökning
            // och kan ta en minut. Lyckas inte den direkta inom 12 sekunder går vi över till att vänta på klockan.
            final BluetoothDevice fd = dev;
            open(fd, false);
            final int gen = generation;
            h.postDelayed(() -> {
                if (running && gen == generation && !ready && !discoverStarted) {
                    log("Direkt anslutning tog för lång tid, väntar på klockan i stället");
                    open(fd, true);
                }
            }, 12000);
            return;
        }
        startScan(ad);
    }

    private void startScan(BluetoothAdapter ad) {
        if (checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN) != PackageManager.PERMISSION_GRANTED) {
            setStatus("Appen saknar lov att söka efter klockan");
            return;
        }
        scanner = ad.getBluetoothLeScanner();
        if (scanner == null) {
            setStatus("Slå på Bluetooth");
            later(10000);
            return;
        }
        List<ScanFilter> filters = new ArrayList<>();
        filters.add(new ScanFilter.Builder().setDeviceName(WATCH_NAME).build());
        try {
            scanner.startScan(filters, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), scanCb);
        } catch (Exception e) {
            log("Sökningen gick inte att starta: " + e.getMessage());
            later(15000);
            return;
        }
        scanning = true;
        setStatus("Söker efter klockan…");
        log("Söker efter " + WATCH_NAME);
        final int gen = generation;
        h.postDelayed(() -> {
            if (!running || gen != generation || !scanning) return;
            stopScan();
            setStatus("Hittar inte klockan. Försöker igen snart");
            log("Hittade inte klockan på 30 sekunder");
            later(30000);
        }, 30000);
    }

    private void stopScan() {
        if (scanning && scanner != null) {
            try {
                scanner.stopScan(scanCb);
            } catch (Exception ignored) {
            }
        }
        scanning = false;
    }

    private final ScanCallback scanCb = new ScanCallback() {
        @Override
        public void onScanResult(int callbackType, ScanResult result) {
            final BluetoothDevice d = result.getDevice();
            h.post(() -> {
                if (running && scanning) {
                    log("Hittade klockan");
                    open(d, false);
                }
            });
        }

        @Override
        public void onScanFailed(int errorCode) {
            h.post(() -> {
                scanning = false;
                log("Sökningen misslyckades (" + errorCode + ")");
                later(15000);
            });
        }
    };

    private void open(BluetoothDevice dev, boolean auto) {
        stopScan();
        closeGatt();
        generation++;
        prefs().edit().putString(ADDR, dev.getAddress()).apply();
        setStatus("Ansluter till klockan…");
        log("Ansluter" + (auto ? " (väntar tills klockan är nära)" : ""));
        gatt = dev.connectGatt(this, auto, cb, BluetoothDevice.TRANSPORT_LE);
        if (gatt == null) {
            log("Telefonen ville inte ansluta");
            later(10000);
        }
    }

    private void closeGatt() {
        setReady(false);
        dropQueue();
        chW = null;
        chN = null;
        if (gatt != null) {
            try {
                gatt.disconnect();
                gatt.close();
            } catch (Exception ignored) {
            }
            gatt = null;
        }
    }

    private final BluetoothGattCallback cb = new BluetoothGattCallback() {
        @Override
        public void onConnectionStateChange(final BluetoothGatt g, final int st, final int newState) {
            h.post(() -> {
                if (g != gatt || !running) return;
                if (newState == BluetoothProfile.STATE_CONNECTED) {
                    log("Kontakt med klockan, förbereder");
                    setReady(false);
                    dropQueue();
                    discoverStarted = false;
                    rx = new byte[0];
                    mtu = 23;
                    h.postDelayed(() -> {
                        if (g != gatt) return;
                        if (!g.requestMtu(517)) discover(g);
                    }, 300);
                    // Svarar telefonen aldrig om paketstorleken går vi vidare ändå
                    h.postDelayed(() -> {
                        if (g == gatt) discover(g);
                    }, 3000);
                } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                    setReady(false);
                    dropQueue();
                    log("Frånkopplad (" + st + ")");
                    setStatus("Väntar på klockan");
                    if (st == 133 || st == 129 || st == 257) {
                        // Androids Bluetooth har krånglat: en ny kontakt från början fungerar, connect() på den gamla gör det sällan
                        refreshCache(g);
                        closeGatt();
                        later(2000);
                        return;
                    }
                    // connect() på samma kontakt väntar tills klockan är nära igen
                    boolean again = false;
                    try {
                        again = g.connect();
                    } catch (Exception ignored) {
                    }
                    if (!again) {
                        closeGatt();
                        later(5000);
                    }
                }
            });
        }

        @Override
        public void onMtuChanged(final BluetoothGatt g, final int m, final int st) {
            h.post(() -> {
                if (g != gatt) return;
                if (st == BluetoothGatt.GATT_SUCCESS) mtu = m;
                discover(g);
            });
        }

        @Override
        public void onServicesDiscovered(final BluetoothGatt g, final int st) {
            h.post(() -> {
                if (g != gatt) return;
                chipScan(g);
                BluetoothGattService s = g.getService(SVC);
                if (s == null) {
                    log("Hittar inte klockans tjänst (" + st + ")");
                    setStatus("Ansluter om till klockan…");
                    refreshCache(g);
                    closeGatt();
                    later(3000);
                    return;
                }
                chW = s.getCharacteristic(CH_W);
                chN = s.getCharacteristic(CH_N);
                if (chW == null || chN == null) {
                    log("Klockans kanaler saknas");
                    refreshCache(g);
                    closeGatt();
                    later(3000);
                    return;
                }
                g.setCharacteristicNotification(chN, true);
                BluetoothGattDescriptor d = chN.getDescriptor(CCCD);
                if (d == null) {
                    onReady();
                    return;
                }
                boolean indicate = (chN.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY) == 0;
                d.setValue(indicate ? BluetoothGattDescriptor.ENABLE_INDICATION_VALUE : BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
                if (!g.writeDescriptor(d)) {
                    log("Kunde inte börja lyssna på klockan");
                    onReady();
                }
            });
        }

        @Override
        public void onDescriptorWrite(final BluetoothGatt g, BluetoothGattDescriptor d, int st) {
            h.post(() -> {
                if (g == gatt) onReady();
            });
        }

        @Override
        public void onCharacteristicWrite(final BluetoothGatt g, BluetoothGattCharacteristic c, int st) {
            h.post(() -> {
                if (g != gatt) return;
                wrote();
            });
        }

        // Chip-koll: svar på läsning av enhetsinformation (äldre och nyare Android)
        @Override
        public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int st) {
            final byte[] v = c.getValue();
            h.post(() -> chipRead(g, c, v, st));
        }

        @Override
        public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v, int st) {
            h.post(() -> chipRead(g, c, v, st));
        }

        // Äldre Android anropar den här
        @Override
        public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
            byte[] v = c.getValue();
            if (v == null) return;
            final byte[] copy = v.clone();
            h.post(() -> feed(copy));
        }

        // Android 13 och senare anropar den här
        @Override
        public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v) {
            final byte[] copy = v.clone();
            h.post(() -> feed(copy));
        }
    };

    private void discover(BluetoothGatt g) {
        if (discoverStarted) return;
        discoverStarted = true;
        if (!g.discoverServices()) {
            log("Kunde inte läsa klockans tjänster");
            closeGatt();
            later(3000);
        }
    }

    // ---------- Chip-koll: bara läsning, ändrar inget i klockan ----------
    private final java.util.ArrayDeque<BluetoothGattCharacteristic> chipQ = new java.util.ArrayDeque<>();
    private boolean chipDone = false;

    private static String shortU(java.util.UUID u) {
        String t = u.toString();
        return t.endsWith("-0000-1000-8000-00805f9b34fb") && t.startsWith("0000") ? t.substring(4, 8) : t;
    }

    /** Listar klockans tjänster och letar efter kända kännetecken för olika chiptillverkare. */
    /** Kör chip-kollen nu, på den anslutning som redan finns (när appen öppnas). */
    static void chipNow() {
        WatchService w = instance;
        if (w == null) return;
        // Väntar tills sidan har laddat, annars hamnar raderna aldrig i loggen du ser
        w.h.removeCallbacksAndMessages("chip");
        w.h.postAtTime(() -> {
            if (w.gatt == null || !w.ready) { log("Chip-koll: klockan är inte ansluten än, prova igen om en stund"); return; }
            w.chipDone = false;
            w.chipScan(w.gatt);
        }, "chip", SystemClock.uptimeMillis() + 10000);
    }

    private void chipScan(BluetoothGatt g) {
        if (chipDone || g == null) return;
        chipQ.clear();
        StringBuilder b = new StringBuilder();
        java.util.List<String> hints = new java.util.ArrayList<>();
        for (BluetoothGattService sv : g.getServices()) {
            String id = shortU(sv.getUuid());
            b.append(id).append(" [");
            for (BluetoothGattCharacteristic c : sv.getCharacteristics()) b.append(shortU(c.getUuid())).append(' ');
            b.append("] ");
            String l = id.toLowerCase(java.util.Locale.ROOT);
            if (l.equals("ae00") || l.equals("ae30")) hints.add("JieLi (tjänst " + id + ")");
            if (l.equals("fe59")) hints.add("Nordic (uppdateringstjänst FE59)");
            if (l.equals("d0ff") || l.equals("ffd0")) hints.add("Realtek (uppdateringstjänst " + id + ")");
            if (l.equals("fee7")) hints.add("kinesisk standardtjänst FEE7");
            if (l.startsWith("e49a")) hints.add("Actions (tjänst " + id + ")");
            if (l.equals("180a")) for (BluetoothGattCharacteristic c : sv.getCharacteristics()) chipQ.add(c);
        }
        String all = b.toString().trim();
        log("Chip-koll, tjänster: " + all);
        log("Chip-koll, ledtrådar: " + (hints.isEmpty() ? "inga kända kännetecken" : android.text.TextUtils.join(", ", hints)));
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("chip_tjanster", all).putString("chip_ledtradar", android.text.TextUtils.join(", ", hints)).apply();
        if (chipQ.isEmpty()) log("Chip-koll: klockan har ingen enhetsinformation (180A)");
        chipDone = true;
        h.postDelayed(() -> chipNext(g), ready ? 500 : 6000);   // efter att klockan blivit klar
    }

    private void chipNext(BluetoothGatt g) {
        if (g != gatt) return;
        BluetoothGattCharacteristic c = chipQ.poll();
        if (c == null) return;
        if ((c.getProperties() & BluetoothGattCharacteristic.PROPERTY_READ) == 0 || !g.readCharacteristic(c)) h.postDelayed(() -> chipNext(g), 300);
    }

    private void chipRead(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] v, int st) {
        String name;
        switch (shortU(c.getUuid())) {
            case "2a29": name = "Tillverkare"; break;
            case "2a24": name = "Modell"; break;
            case "2a25": name = "Serienummer"; v = null; break;   // visas inte
            case "2a26": name = "Firmware"; break;
            case "2a27": name = "Hårdvara"; break;
            case "2a28": name = "Mjukvara"; break;
            case "2a23": name = "System-id"; break;
            case "2a50": name = "PnP-id"; break;
            default: name = shortU(c.getUuid());
        }
        if (v != null && st == BluetoothGatt.GATT_SUCCESS) {
            boolean text = true; for (byte x : v) if (x != 0 && (x < 32 || x > 126)) { text = false; break; }
            StringBuilder hx = new StringBuilder(); for (byte x : v) hx.append(String.format("%02x", x));
            String val = text ? new String(v, java.nio.charset.StandardCharsets.UTF_8).trim() : hx.toString();
            log("Chip-koll, " + name + ": " + val);
            getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("chip_" + name, val).apply();
        }
        h.postDelayed(() -> chipNext(g), 250);
    }

    private void onReady() {
        if (ready) return;
        String k = prefs().getString(KEY, "");
        if (k.matches("ba[0-9a-f]{50}")) {
            // Hälsning och bindning, samma som webbsidan skickar
            sendRaw(hexToBytes(k));
            byte[] bind = new byte[13];
            System.arraycopy(hexToBytes(k.substring(26, 50)), 0, bind, 0, 12);
            bind[12] = 1;
            sendRaw(frame(0x04, 0x44, bind, seq++));
        } else {
            log("Nyckeln saknas. Klistra in din personliga länk i appen");
        }
        // Samma start som webbsidan gör, och som klockan setts svara på: fråga efter urtavlan, ställ tiden, läs batteriet
        sendRaw(frame(0x16, 0x01, new byte[]{0, 0}, seq++));
        java.util.Calendar c = java.util.Calendar.getInstance();
        int tz = (c.get(java.util.Calendar.ZONE_OFFSET) + c.get(java.util.Calendar.DST_OFFSET)) / 3600000 * 10;
        sendRaw(frame(0x02, 0x20, new byte[]{(byte) (c.get(java.util.Calendar.YEAR) - 2000), (byte) (c.get(java.util.Calendar.MONTH) + 1), (byte) c.get(java.util.Calendar.DAY_OF_MONTH),
                (byte) c.get(java.util.Calendar.HOUR_OF_DAY), (byte) c.get(java.util.Calendar.MINUTE), (byte) c.get(java.util.Calendar.SECOND), 0, (byte) tz}, seq++));
        sendRaw(frame(0x04, 0x40, new byte[0], seq++));
        setStatus("Ansluten till klockan");
        log("Ansluten. Musikknapparna på klockan styr nu telefonen");
        setReady(true);
        lastRx = SystemClock.uptimeMillis();
        probeAt = 0;
        brightApplied = null;
        h.postDelayed(this::applyBright, 5000);
        h.postDelayed(() -> Reminders.flush(this), 3000);
    }

    /** Öppnar en skärm i appen. Från bakgrunden kräver Android lovet "Visa ovanpå andra appar". */
    private void openActivity(Class<?> c) {
        try {
            startActivity(new Intent(this, c).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP));
        } catch (Exception e) {
            log("Kunde inte öppna " + c.getSimpleName() + ": " + e.getMessage());
        }
        if (!android.provider.Settings.canDrawOverlays(this)) log("Tips: ge Min klocka lovet Visa ovanpå andra appar, så öppnas kameran även när appen ligger i bakgrunden");
    }

    // ---------- hälsa i bakgrunden ----------
    // När appen är stängd hämtar tjänsten själv dagens steg och puls var 20:e minut och sparar dem i telefonen.
    // Samma frågor som sidan ställer (0A/A6 och 0A/A0); när appen är öppen sköter sidan det, så de krockar inte.
    private int bgKey = -1;
    private final List<byte[]> bgParts = new ArrayList<>();
    private Runnable bgNext = null;
    private boolean bgBusy = false;
    private long bgLast = 0;

    private boolean bgCollect(int cmd, int key, int flags, byte[] d) {
        if (bgKey < 0 || cmd != 0x0A || key != bgKey) return false;
        bgParts.add(d);
        h.removeCallbacks(bgTimeout);
        if ((flags & 0x40) != 0 && bgKey != 0xAC) h.postDelayed(bgTimeout, 4000);   // fler delar kommer
        else h.post(bgTimeout);
        return true;
    }

    private final Runnable bgTimeout = () -> {
        bgKey = -1;
        Runnable r = bgNext;
        bgNext = null;
        if (r != null) r.run();
    };

    private void bgAsk(int cmd, int key, byte[] data, int replyKey, long ms, Runnable then) {
        bgParts.clear();
        bgKey = replyKey;
        bgNext = then;
        send(cmd, key, data);
        h.postDelayed(bgTimeout, ms);
    }

    void bgHealthMaybe() {
        long now = System.currentTimeMillis();
        if (bgBusy || web != null || now - bgLast < 20 * 60 * 1000L) return;
        bgLast = now;
        bgBusy = true;
        final java.util.Calendar c = java.util.Calendar.getInstance();
        final byte[] q = {0, (byte) (c.get(java.util.Calendar.YEAR) - 2000), (byte) (c.get(java.util.Calendar.MONTH) + 1), (byte) c.get(java.util.Calendar.DAY_OF_MONTH),
                (byte) c.get(java.util.Calendar.HOUR_OF_DAY), (byte) c.get(java.util.Calendar.MINUTE), (byte) c.get(java.util.Calendar.SECOND), 1};
        final long[] live = {-1};
        final int[][] hours = {null};
        bgAsk(0x0A, 0xA6, new byte[]{3}, 0xAC, 3000, () -> {
            for (byte[] d : bgParts) if (d.length >= 4) live[0] = u32(d, 0);
            byte[] qs = q.clone(); qs[0] = 3;
            bgAsk(0x0A, 0xA0, qs, 0xA3, 4000, () -> {
                hours[0] = bgSteps(new ArrayList<>(bgParts), q);
                byte[] qh = q.clone(); qh[0] = 2;
                bgAsk(0x0A, 0xA0, qh, 0xA4, 4000, () -> {
                    List<int[]> hr = bgRecords(new ArrayList<>(bgParts), q);
                    bgStore(live[0], hours[0], hr);
                    bgBusy = false;
                });
            });
        });
    }

    private static long u32(byte[] d, int i) {
        return ((long) (d[i] & 255) << 24) | ((d[i + 1] & 255) << 16) | ((d[i + 2] & 255) << 8) | (d[i + 3] & 255);
    }

    private static boolean sameDay(byte[] d, int i, byte[] q) {
        return d.length > i + 2 && d[i] == q[1] && d[i + 1] == q[2] && d[i + 2] == q[3];
    }

    /** Stegen per timme (klockan skickar en löpande summa per timme). */
    private static int[] bgSteps(List<byte[]> parts, byte[] q) {
        int[] out = null;
        for (byte[] d : parts) {
            if (d.length < 100 || !sameDay(d, 0, q)) continue;
            if (out == null) out = new int[24];
            for (int h = 0; h < 24; h++) {
                int v = (d[4 + h * 4] & 255) == 0xFF ? 0 : (int) u32(d, 4 + h * 4);
                if (v > out[h]) out[h] = v;
            }
        }
        return out;
    }

    /** Pulsmätningar: poster om 7 byte (år, mån, dag, timme, minut, ?, värde). */
    private static List<int[]> bgRecords(List<byte[]> parts, byte[] q) {
        java.io.ByteArrayOutputStream all = new java.io.ByteArrayOutputStream();
        for (byte[] p : parts) all.write(p, 0, p.length);
        byte[] a = all.toByteArray();
        java.util.TreeMap<Integer, int[]> m = new java.util.TreeMap<>();
        for (int i = 0; i + 7 <= a.length; i += 7) {
            if (a[i] != q[1] || a[i + 1] != q[2] || a[i + 2] != q[3]) continue;
            int v = a[i + 6] & 255;
            if (v == 0 || v == 255) continue;
            m.put((a[i + 3] & 255) * 60 + (a[i + 4] & 255), new int[]{a[i + 3] & 255, a[i + 4] & 255, v});
        }
        return new ArrayList<>(m.values());
    }

    /** Sparar det som hämtats, både per dag och som det Klocka och Hälsa visar direkt. */
    private void bgStore(long live, int[] cum, List<int[]> hr) {
        try {
            SharedPreferences p = prefs();
            String day = new SimpleDateFormat("yyyyMMdd", Locale.ROOT).format(new Date());
            org.json.JSONObject o = new org.json.JSONObject(p.getString("cache_halsa", "{}"));
            int total = (int) Math.max(0, live);
            org.json.JSONArray hrs = new org.json.JSONArray();
            if (cum != null) {
                int prev = 0;
                for (int h = 0; h < 24; h++) { total = Math.max(total, cum[h]); hrs.put(Math.max(0, cum[h] - prev)); if (cum[h] > 0) prev = cum[h]; }
                o.put("hours", hrs);
            }
            if (total > 0 || live >= 0) o.put("steps", total);
            if (!hr.isEmpty()) {
                org.json.JSONArray pv = new org.json.JSONArray();
                for (int[] r : hr) pv.put(r[2]);
                o.put("hr", pv);
                o.put("pulse", hr.get(hr.size() - 1)[2]);
            }
            String js = o.toString();
            p.edit().putString("cache_halsa", js).putString("bg_halsa_" + day, js).putLong("bg_halsa_tid", System.currentTimeMillis()).apply();
            new Handler(Looper.getMainLooper()).post(() -> se.minklocka.app.WatchState.putHealth(js));
            log("Hälsa hämtad i bakgrunden: " + total + " steg, " + hr.size() + " pulsmätningar");
        } catch (Exception e) {
            log("Hälsa i bakgrunden: " + e.getMessage());
        }
    }

    // ---------- skicka från appen själv (aviseringar, ljusstyrka) ----------
    /** Skickar ett kommando till klockan. Får anropas från vilken tråd som helst. */
    void send(final int cmd, final int key, final byte[] data) {
        h.post(() -> {
            if (!ready || gatt == null || chW == null) return;
            sendRaw(frame(cmd, key, data, seq++));
        });
    }

    // ---------- ljusstyrka efter tid på dygnet ----------
    // Sidan läser klockans skärminställning (02/F0) och sparar två färdiga skrivningar (02/EE): en för dagen och en för natten.
    // Allt utom ljusstyrkan är detsamma som klockan själv svarade. Här skickas rätt skrivning när det blir dag eller natt.
    static final String B_ON = "ljus_pa", B_DAY = "ljus_dag", B_NIGHT = "ljus_natt", B_FROM = "ljus_fran", B_TO = "ljus_till";
    private String brightApplied = null;

    void applyBright() {
        if (!ready) return;
        SharedPreferences p = prefs();
        if (!p.getBoolean(B_ON, false)) return;
        java.util.Calendar c = java.util.Calendar.getInstance();
        int now = c.get(java.util.Calendar.HOUR_OF_DAY) * 60 + c.get(java.util.Calendar.MINUTE);
        int from = p.getInt(B_FROM, 7 * 60), to = p.getInt(B_TO, 21 * 60);
        boolean day = now >= from && now < to;
        String hx = p.getString(day ? B_DAY : B_NIGHT, "");
        if (!hx.matches("([0-9a-f]{2}){8}") || hx.equals(brightApplied)) return;
        sendRaw(frame(0x02, 0xEE, hexToBytes(hx), seq++));
        brightApplied = hx;
        log("Ljusstyrka för " + (day ? "dagen" : "natten") + ": " + (Integer.parseInt(hx.substring(0, 2), 16)));
    }

    /** Sidan har ändrat inställningen. Skicka om direkt. */
    static void brightChanged() {
        final WatchService s = instance;
        if (s == null) return;
        s.h.post(() -> {
            s.brightApplied = null;
            s.applyBright();
        });
    }

    private final Runnable brightTick = new Runnable() {
        @Override
        public void run() {
            applyBright();
            h.postDelayed(this, 5 * 60 * 1000);
        }
    };

    // ---------- skicka ----------
    private void sendRaw(byte[] data) {
        enqueue(data, 0);
    }

    /** Webbsidan vill skriva till klockan. Kvittot (done) kommer när sista biten har gått iväg. */
    void webWrite(int id, byte[] data) {
        if (!ready || gatt == null || chW == null || data.length == 0) {
            Web w = web;
            if (w != null) w.done(id, false);
            return;
        }
        enqueue(data, id);
    }

    private void enqueue(byte[] data, int id) {
        int size = Math.max(20, Math.min(512, mtu - 3));
        for (int off = 0; off < data.length; off += size) {
            byte[] part = new byte[Math.min(size, data.length - off)];
            System.arraycopy(data, off, part, 0, part.length);
            queue.add(new Part(part, off + size >= data.length ? id : 0));
        }
        pump();
    }

    private void wrote() {
        Part p = flying;
        flying = null;
        writing = false;
        Web w = web;
        if (p != null && p.id > 0 && w != null) w.done(p.id, true);
        pump();
    }

    private void pump() {
        if (writing || queue.isEmpty() || gatt == null || chW == null) return;
        Part part = queue.peek();
        chW.setWriteType(BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);
        chW.setValue(part.b);
        if (gatt.writeCharacteristic(chW)) {
            queue.poll();
            flying = part;
            writing = true;
            pumpTries = 0;
            // Skulle kvittot utebli fortsätter kön ändå
            final BluetoothGatt g = gatt;
            final long t = SystemClock.uptimeMillis();
            lastWrite = t;
            h.postDelayed(() -> {
                if (g == gatt && writing && lastWrite == t) wrote();
            }, 1500);
        } else if (++pumpTries > 60) {
            log("Telefonen tar inte emot mer att skicka. Kön töms");
            dropQueue();
        } else {
            h.postDelayed(this::pump, 80);
        }
    }

    private long lastWrite;

    // ---------- ta emot ----------
    // ---------- vakt: märker när klockan tyst slutat svara ----------
    // Loggen 15/10 visade att kontakten kan dö utan att Android märker det: appen står kvar som ansluten
    // men klockan svarar inte, och då når inte heller Hitta telefonen eller kameran appen.
    private long lastRx = 0, probeAt = 0;
    private int silentRestarts = 0;

    private final Runnable watchdog = new Runnable() {
        @Override
        public void run() {
            checkAlive(false);
            unstick();
            wakeAlarm();
            Updater.check(WatchService.this, false);   // högst var tredje timme
            if (ready) Weather.maybe(WatchService.this);   // högst en gång i timmen
            if (ready) bgHealthMaybe();   // hälsan hämtas även när appen är stängd
            h.postDelayed(this, 30 * 1000);
        }
    };

    // Har appen stått utan kontakt en minut (Android gav upp tyst, fel 133, gammal tjänstelista i telefonen)
    // börjar den om från början i stället för att vänta för evigt på "Väntar på klockan".
    private long downSince = 0;

    void unstick() {
        if (!running || ready) return;
        long now = SystemClock.uptimeMillis();
        if (downSince == 0) { downSince = now; return; }
        if (scanning || now - downSince < 60 * 1000) return;
        log("Ingen kontakt på " + (now - downSince) / 1000 + " s. Börjar om från början");
        downSince = now;
        closeGatt();
        begin();
    }

    /** Larm var femte minut som väcker tjänsten även när telefonen sover djupt (då står vanliga timers still). */
    private PendingIntent wakePi() {
        return PendingIntent.getForegroundService(this, 4, new Intent(this, WatchService.class).setAction(ACTION_WAKE), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private void cancelWake() {
        try { getSystemService(android.app.AlarmManager.class).cancel(wakePi()); } catch (Exception ignored) { }
    }

    private void wakeAlarm() {
        try {
            android.app.AlarmManager am = getSystemService(android.app.AlarmManager.class);
            am.setAndAllowWhileIdle(android.app.AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 5 * 60 * 1000, wakePi());
        } catch (Exception e) {
            log("Kunde inte boka väckning: " + e.getMessage());
        }
    }

    /** Telefonen minns klockans tjänster. Har klockan startat om kan listan vara gammal, så den rensas. */
    private static void refreshCache(BluetoothGatt g) {
        try {
            java.lang.reflect.Method m = g.getClass().getMethod("refresh");
            m.invoke(g);
        } catch (Exception ignored) {
        }
    }

    /** Frågar klockan om batteriet om den varit tyst länge (eller direkt när soon=true). Svarar den inte, ansluts den om. */
    void checkAlive(boolean soon) {
        if (!ready || gatt == null) {
            probeAt = 0;
            return;
        }
        long now = SystemClock.uptimeMillis();
        if (probeAt > 0) {
            if (lastRx >= probeAt) {
                probeAt = 0;
                silentRestarts = 0;
            } else if (now - probeAt > 8000) {
                probeAt = 0;
                silentRestarts++;
                log("Klockan har slutat svara fast den står som ansluten. Ansluter om");
                setStatus("Ansluter om till klockan…");
                closeGatt();
                later(silentRestarts > 3 ? 30000 : 1500);
            }
            return;
        }
        if (soon || now - lastRx > 90 * 1000) {
            probeAt = now;
            sendRaw(frame(0x04, 0x40, new byte[0], seq++));
            h.postDelayed(() -> checkAlive(false), 8500);
        }
    }

    /** Anropas efter en avisering: kommer inget kvitto inom 6 s kollas kontakten direkt. */
    static void expectReply() {
        final WatchService s = instance;
        if (s == null) return;
        final long t = SystemClock.uptimeMillis();
        s.h.postDelayed(() -> {
            if (s.lastRx < t) s.checkAlive(true);
        }, 6000);
    }

    private void feed(byte[] v) {
        lastRx = SystemClock.uptimeMillis();
        Web w = web;
        if (w != null) w.rx(v);
        byte[] n = new byte[rx.length + v.length];
        System.arraycopy(rx, 0, n, 0, rx.length);
        System.arraycopy(v, 0, n, rx.length, v.length);
        rx = n;
        while (rx.length >= 8) {
            if ((rx[0] & 255) != 0xBA) {
                int i = 1;
                while (i < rx.length && (rx[i] & 255) != 0xBA) i++;
                rx = java.util.Arrays.copyOfRange(rx, i, rx.length);
                continue;
            }
            int len = ((rx[2] & 255) << 8) | (rx[3] & 255);
            if (rx.length < 8 + len) break;
            byte[] f = java.util.Arrays.copyOfRange(rx, 0, 8 + len);
            rx = java.util.Arrays.copyOfRange(rx, 8 + len, rx.length);
            if (f.length >= 13) {
                byte[] dd = java.util.Arrays.copyOfRange(f, 13, f.length);
                if (bgCollect(f[8] & 255, f[10] & 255, f[1] & 255, dd)) continue;
                handle(f[8] & 255, f[10] & 255, dd);
            }
        }
        if (rx.length > 8192) rx = new byte[0];
    }

    private final java.util.HashMap<Integer, Long> seen = new java.util.HashMap<>();

    private void handle(int cmd, int key, byte[] d) {
        if (cmd == 0x83) {
            log("Klockan känner igen appen");
        } else if (cmd == 0x0D) {
            media(key, d);
        } else if (cmd == 0x04 && key == 0x41 && d.length >= 1) {
            log("Klockans batteri: " + (d[0] & 255) + " %");
            Smart.watchBattery(this, d[0] & 255);
            final int pct = d[0] & 255;
            new Handler(Looper.getMainLooper()).post(() -> se.minklocka.app.WatchState.putBattery(pct));
            getSharedPreferences(PREFS, MODE_PRIVATE).edit().putInt("cache_batt", pct).apply();
        } else if (cmd == 0x02 && key == 0x20) {
            log("Klockans tid är ställd");
        } else if (cmd == 0x05 && key == 0x51) {
            // Hitta telefonen (sett i loggen: 05/51 01). Annat värde: sluta ringa.
            if (d.length > 0 && d[0] == 1) {
                String act = Smart.action(this, "hitta");
                if (act.equals("standard")) FindPhone.start(this);
                else button("Hitta telefon", act);
            } else FindPhone.stop(this);
        } else if (cmd == 0x04 && (key == 0x46 || key == 0x47 || key == 0x48)) {
            // Kameran på klockan: 46 öppna, 47 ta bild, 48 stäng (sett i loggen, namnen från originalappen)
            String act = Smart.action(this, "kamera");
            if (!act.equals("standard")) {
                // Kamerasidan på klockan är en fjärrknapp: avtryckaren gör det du valt i stället för att ta en bild
                if (key == 0x47) button("Kameraknappen", act);
                return;
            }
            if (key == 0x46) {
                log("Klockan öppnar kameran");
                openActivity(CameraActivity.class);
            } else if (key == 0x47) {
                CameraActivity ca = CameraActivity.instance;
                if (ca != null) ca.runOnUiThread(ca::shoot);
                else openActivity(CameraActivity.class);
            } else {
                CameraActivity ca = CameraActivity.instance;
                if (ca != null) ca.runOnUiThread(ca::finish);
            }
        } else if (cmd == 0x06 && key == 0x61) {
            Notifier.reply(this, d);
        } else if (cmd == 0x02 && key == 0xEF) {
            log("Klockan tog emot skärminställningen (" + hex(d) + ")");
        } else {
            // Allt annat skrivs ut, högst en gång var femte sekund per sort, så att det går att se vad klockan skickar
            int id = (cmd << 8) | key;
            long now = SystemClock.uptimeMillis();
            Long last = seen.get(id);
            if (last == null || now - last > 5000) {
                seen.put(id, now);
                byte[] head = d.length > 10 ? java.util.Arrays.copyOf(d, 10) : d;
                log("Från klockan: " + Integer.toHexString(cmd) + "/" + Integer.toHexString(key) + (d.length > 0 ? " " + hex(head) + (d.length > 10 ? " …" : "") : ""));
            }
        }
    }

    /**
     * Klockans musiksida. Provat på klockan: 4 spela eller pausa, 6 föregående, 7 nästa.
     * 0x0A kommer när volymreglaget på klockan ändras.
     */
    private void media(int key, byte[] d) {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        switch (key) {
            case 4:
            case 5:
                press(am, KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE);
                log("Klockan: spela eller pausa");
                break;
            case 6:
                press(am, KeyEvent.KEYCODE_MEDIA_PREVIOUS);
                log("Klockan: föregående låt");
                break;
            case 7:
                press(am, KeyEvent.KEYCODE_MEDIA_NEXT);
                log("Klockan: nästa låt");
                break;
            case 8:
                am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, AudioManager.FLAG_SHOW_UI);
                log("Klockan: volym upp");
                break;
            case 9:
                am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI);
                log("Klockan: volym ner");
                break;
            case 10:
                // Klockans volymreglage. Provat: värdet är klockans läge mellan 0 och 100.
                if (d.length >= 2 && (d[0] & 255) == 1 && (d[1] & 255) <= 100) {
                    volume(am, d[1] & 255);
                    break;
                }
                log("Klockan: okänt volymvärde (" + hex(d) + ")");
                break;
            default:
                log("Klockan: okänd musikknapp " + Integer.toHexString(key) + (d.length > 0 ? " (" + hex(d) + ")" : ""));
        }
    }

    private int volumeTarget = -1, lastPercent = -1;

    /**
     * Telefonens medievolym följer klockans reglage: läget på klockan (0 till 100) blir samma läge på telefonen.
     * Neråt går det direkt. Uppåt glider volymen dit, ett steg var åttonde sekund, i stället för att hoppa.
     * Spelas ljudet i klockans egen högtalare skickar klockan ingenting, och då rörs inte telefonen.
     */
    private void volume(AudioManager am, int percent) {
        int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        volumeTarget = Math.round(percent * max / 100f);
        if (percent != lastPercent) {
            lastPercent = percent;
            log("Klockan: volym " + percent + ", telefonen går mot " + volumeTarget + " av " + max);
        }
        h.removeCallbacks(volumeStep);
        volumeStep.run();
    }

    private final Runnable volumeStep = new Runnable() {
        @Override
        public void run() {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null || volumeTarget < 0) return;
            int cur = am.getStreamVolume(AudioManager.STREAM_MUSIC);
            if (cur == volumeTarget) return;
            int next = volumeTarget < cur ? volumeTarget : cur + 1;
            try {
                am.setStreamVolume(AudioManager.STREAM_MUSIC, next, AudioManager.FLAG_SHOW_UI);
            } catch (Exception e) {
                log("Kunde inte ändra volymen: " + e.getMessage());
                return;
            }
            // Tog telefonen inte emot steget (till exempel en spärr mot högt ljud) slutar vi försöka
            if (am.getStreamVolume(AudioManager.STREAM_MUSIC) == cur) return;
            if (next < volumeTarget) h.postDelayed(this, 125);
        }
    };

    private void button(String which, String act) {
        log(which + ": " + act);
        String msg = Smart.run(this, act);
        if (msg != null) Notifier.push(this, 10, "Min klocka", msg);
    }

    void mediaKey(int code) {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) press(am, code);
    }

    void openVoice() {
        try {
            startActivity(new Intent(this, VoiceActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (Exception e) {
            log("Kunde inte öppna röstassistenten: " + e.getMessage());
        }
    }

    private void press(AudioManager am, int code) {
        long t = SystemClock.uptimeMillis();
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_DOWN, code, 0));
        am.dispatchMediaKeyEvent(new KeyEvent(t, t, KeyEvent.ACTION_UP, code, 0));
    }
}
