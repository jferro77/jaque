package app.jaque;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Texto (o fichero .pgn) que otra app manda con «Compartir». La web lo recoge una vez con `take()`. */
@CapacitorPlugin(name = "SharedText")
public class SharedTextPlugin extends Plugin {

    /** Una partida ocupa unos KB: más que esto no es una partida. */
    private static final int MAX_BYTES = 256 * 1024;

    private String text;

    @Override
    public void load() {
        read(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        read(intent);
        if (text != null) notifyListeners("shared", new JSObject());
    }

    @PluginMethod
    public void take(PluginCall call) {
        JSObject result = new JSObject();
        if (text != null) result.put("text", text);
        text = null;
        call.resolve(result);
    }

    private void read(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        // Reabrir la app desde «recientes» repite el intent: ya se atendió.
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        try {
            // Los datos vienen de otra app: pueden estar mal formados.
            CharSequence shared = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            Uri file = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            // Solo contenido que comparte otra app: con «file:» podrían pedirse ficheros propios de Jaque.
            if (file != null && "content".equals(file.getScheme())) text = readFile(file);
            else if (shared != null) text = shared.length() > MAX_BYTES ? shared.subSequence(0, MAX_BYTES).toString() : shared.toString();
            intent.removeExtra(Intent.EXTRA_TEXT);
            intent.removeExtra(Intent.EXTRA_STREAM);
        } catch (Exception e) {
            text = null;
        }
    }

    private String readFile(Uri uri) throws Exception {
        try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while (out.size() < MAX_BYTES && (n = in.read(buffer)) > 0) out.write(buffer, 0, n);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
