package io.github.leegeonjin.eastasiancalendar;

import android.Manifest;
import android.graphics.Color;
import android.widget.Toast;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "EastAsianCalendar",
    permissions = {
        @Permission(
            alias = EastAsianCalendarPlugin.CALENDAR,
            strings = { Manifest.permission.READ_CALENDAR, Manifest.permission.WRITE_CALENDAR }
        ),
    }
)
public class EastAsianCalendarPlugin extends Plugin {
    static final String CALENDAR = "calendar";

    private HtmlPrinter printer;

    @PluginMethod
    public void updateWidget(PluginCall call) {
        JSObject table = call.getObject("table");
        if (table == null) {
            call.reject("table required");
            return;
        }
        WidgetDays.save(getContext(), table);
        TodayWidgetProvider.updateAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void requestCalendarAccess(PluginCall call) {
        if (getPermissionState(CALENDAR) == PermissionState.GRANTED) {
            resolveCalendarAccess(call);
        } else {
            requestPermissionForAlias(CALENDAR, call, "resolveCalendarAccess");
        }
    }

    @PermissionCallback
    private void resolveCalendarAccess(PluginCall call) {
        call.resolve(
            new JSObject().put("granted", getPermissionState(CALENDAR) == PermissionState.GRANTED)
        );
    }

    @PluginMethod
    public void insertCalendarEvent(PluginCall call) {
        JSObject event = call.getObject("event");
        String calendarName = call.getString("calendarName");
        if (event == null || calendarName == null) {
            call.reject("event and calendarName required");
            return;
        }
        getBridge().execute(() -> {
            try {
                int count = DeviceCalendar.insert(getContext(), calendarName, event);
                call.resolve(new JSObject().put("count", count));
            } catch (Exception e) {
                call.reject("Unable to add to the device calendar", e);
            }
        });
    }

    @PluginMethod
    public void printHtml(PluginCall call) {
        String html = call.getString("html");
        String jobName = call.getString("jobName");
        if (html == null || jobName == null) {
            call.reject("html and jobName required");
            return;
        }
        getActivity().runOnUiThread(() -> {
            if (printer == null) printer = new HtmlPrinter(getActivity());
            printer.print(html, jobName, new HtmlPrinter.Callback() {
                @Override
                public void onStarted() {
                    call.resolve();
                }

                @Override
                public void onFailed(Exception error) {
                    call.reject("Unable to print", error);
                }
            });
        });
    }

    @PluginMethod
    public void showToast(PluginCall call) {
        String text = call.getString("text", "");
        getActivity().runOnUiThread(() -> {
            Toast.makeText(getContext(), text, Toast.LENGTH_LONG).show();
            call.resolve();
        });
    }

    /** Colour behind the page, visible under the system bars on WebViews without safe-area insets. */
    @PluginMethod
    public void setWindowBackground(PluginCall call) {
        int color;
        try {
            color = Color.parseColor(call.getString("color", ""));
        } catch (IllegalArgumentException e) {
            // An exception that escapes a plugin method kills the app.
            call.reject("color must be #rrggbb", e);
            return;
        }
        getActivity().runOnUiThread(() -> {
            getActivity().getWindow().getDecorView().setBackgroundColor(color);
            call.resolve();
        });
    }
}
