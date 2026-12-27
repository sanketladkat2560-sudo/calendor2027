package com.shubhcalendar.y2027;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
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
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(CRIMSON),
            SystemBarStyle.light(Color.WHITE, Color.WHITE)
        );
        super.onCreate(savedInstanceState);

        View decor = getWindow().getDecorView();
        getWindow().setBackgroundDrawable(new ColorDrawable(CRIMSON));
        decor.setBackgroundColor(CRIMSON);

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decor);
        if (controller != null) {
            controller.setAppearanceLightStatusBars(false);    // white clock/battery icons on red
            controller.setAppearanceLightNavigationBars(true); // dark gesture bar on white
        }

        // SINGLE clean inset handler (Capacitor SystemBars insetsHandling is disabled in capacitor.config.json):
        // - Top / left / right padding on decorView reveals solid CRIMSON right behind the status bar (ZERO white gap!)
        // - Bottom padding on android.R.id.content keeps the gesture bar area seamless WHITE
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
