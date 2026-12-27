package com.shubhcalendar.y2027;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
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

        // Make window & decorView solid crimson so NO white strip ever appears above the header
        getWindow().setBackgroundDrawable(new ColorDrawable(CRIMSON));
        View decor = getWindow().getDecorView();
        decor.setBackgroundColor(CRIMSON);

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decor);
        if (controller != null) {
            controller.setAppearanceLightStatusBars(false);    // crisp white clock/battery icons on red
            controller.setAppearanceLightNavigationBars(true); // crisp dark gesture bar on white
        }

        View content = findViewById(android.R.id.content);
        if (content != null) {
            // Paint every ancestor container above android.R.id.content solid crimson too!
            ViewParent p = content.getParent();
            while (p instanceof View) {
                ((View) p).setBackgroundColor(CRIMSON);
                p = p.getParent();
            }

            // android.R.id.content itself is white so the bottom gesture bar area is clean white,
            // while topMargin reveals the crimson ancestor cleanly behind the status bar / notch.
            content.setBackgroundColor(Color.WHITE);

            ViewCompat.setOnApplyWindowInsetsListener(content, (view, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                ViewGroup.LayoutParams lp = view.getLayoutParams();
                if (lp instanceof ViewGroup.MarginLayoutParams) {
                    ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) lp;
                    mlp.topMargin = bars.top;
                    mlp.leftMargin = bars.left;
                    mlp.rightMargin = bars.right;
                    view.setLayoutParams(mlp);
                }
                view.setPadding(0, 0, 0, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(content);
        }
    }
}
