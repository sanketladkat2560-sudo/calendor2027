# ProGuard / R8 rules for Shubh Calendar 2027 (Capacitor Android)

# Keep Capacitor bridge and plugins safe from minification
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }

# Keep WebView JavaScript interfaces intact
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve line numbers for readable Play Console crash stack traces
-keepattributes SourceFile,LineNumberTable
-keepattributes *Annotation*

# Avoid warnings from optional Cordova / support classes
-dontwarn com.getcapacitor.**
-dontwarn org.apache.cordova.**
