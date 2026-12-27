package com.shubhcalendar.y2027;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int CRIMSON = Color.parseColor("#C81E1E");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Guarantee ZERO native ActionBar / Title bar on any Android version or OEM
        supportRequestWindowFeature(Window.FEATURE_NO_TITLE);
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(CRIMSON),
            SystemBarStyle.light(Color.WHITE, Color.WHITE)
        );
        super.onCreate(savedInstanceState);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }
        if (getActionBar() != null) {
            getActionBar().hide();
        }

        View decor = getWindow().getDecorView();
        getWindow().setBackgroundDrawable(new ColorDrawable(CRIMSON));
        decor.setBackgroundColor(CRIMSON);

        // Prevent OEM auto-dark mode from turning our red/white UI black
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            decor.setForceDarkAllowed(false);
            if (getBridge() != null) {
                WebView wv = getBridge().getWebView();
                if (wv != null) {
                    wv.setForceDarkAllowed(false);
                }
            }
        }

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decor);
        if (controller != null) {
            controller.setAppearanceLightStatusBars(false);    // white clock/battery icons on red
            controller.setAppearanceLightNavigationBars(true); // dark gesture pill on white
        }

        // Single clean inset handler (Capacitor SystemBars plugin disabled in capacitor.config.json)
        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.WHITE);
        }

        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, windowInsets) -> {
            Insets bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            v.setPadding(bars.left, bars.top, bars.right, 0);
            if (content != null) {
                content.setPadding(0, 0, 0, bars.bottom);
            }
            return new WindowInsetsCompat.Builder(windowInsets)
                .setInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(),
                    Insets.of(0, 0, 0, 0)
                )
                .build();
        });
        ViewCompat.requestApplyInsets(decor);
    }
}
