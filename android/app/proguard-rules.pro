# QuickJS calls back into these classes from native code.
-keep class com.whl.quickjs.** { *; }
# kotlinx.serialization: keep the generated serializers of the app's models.
-keepclassmembers @kotlinx.serialization.Serializable class app.funlibs.** {
    *** Companion;
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class app.funlibs.**$$serializer { *; }
