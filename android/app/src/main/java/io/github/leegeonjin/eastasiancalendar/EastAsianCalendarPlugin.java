package io.github.leegeonjin.eastasiancalendar;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;

@CapacitorPlugin(name = "EastAsianCalendar")
public class EastAsianCalendarPlugin extends Plugin {

    @PluginMethod
    public void updateWidget(PluginCall call) {
        String month = call.getString("monthLine", "");
        String day = call.getString("dayLine", "");
        String combined = call.getString("combined", "");

        SharedPreferences prefs = getContext()
            .getSharedPreferences(TodayWidgetProvider.PREFS, Context.MODE_PRIVATE);
        prefs.edit()
            .putString(TodayWidgetProvider.KEY_MONTH, month)
            .putString(TodayWidgetProvider.KEY_DAY, day)
            .putString(TodayWidgetProvider.KEY_COMBINED, combined)
            .putString("locale", call.getString("locale", ""))
            .putString("calendarSystem", call.getString("calendarSystem", ""))
            .apply();

        TodayWidgetProvider.updateAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void openIcs(PluginCall call) {
        String path = call.getString("path");
        if (path == null || path.isEmpty()) {
            call.reject("path required");
            return;
        }
        String mime = call.getString("mimeType", "text/calendar");
        try {
            Uri uri;
            if (path.startsWith("content://") || path.startsWith("file://")) {
                uri = Uri.parse(path);
                if ("file".equals(uri.getScheme()) && uri.getPath() != null) {
                    File file = new File(uri.getPath());
                    uri = FileProvider.getUriForFile(
                        getContext(),
                        getContext().getPackageName() + ".fileprovider",
                        file
                    );
                }
            } else {
                File file = new File(path);
                uri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    file
                );
            }

            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, mime);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(Intent.createChooser(intent, null));
            call.resolve();
        } catch (Exception e) {
            call.reject("Unable to open calendar file", e);
        }
    }

    @PluginMethod
    public void printHtml(PluginCall call) {
        String html = call.getString("html");
        String jobName = call.getString("jobName", "Chinese Calendar");
        if (html == null) {
            call.reject("html required");
            return;
        }

        getActivity().runOnUiThread(() -> {
            WebView webView = new WebView(getContext());
            webView.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView view, String url) {
                    PrintManager printManager =
                        (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
                    if (printManager == null) {
                        call.reject("Print service unavailable");
                        return;
                    }
                    PrintDocumentAdapter adapter =
                        view.createPrintDocumentAdapter(jobName);
                    printManager.print(jobName, adapter, new PrintAttributes.Builder().build());
                    call.resolve();
                }
            });
            webView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
        });
    }
}
