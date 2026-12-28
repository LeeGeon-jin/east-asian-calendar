package io.github.leegeonjin.eastasiancalendar;

import android.app.Activity;
import android.content.Context;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Prints HTML from an off-screen WebView, which it keeps alive until the print job is done. */
final class HtmlPrinter {
    interface Callback {
        void onStarted();

        void onFailed(Exception error);
    }

    private final Activity activity;
    private WebView webView;

    HtmlPrinter(Activity activity) {
        this.activity = activity;
    }

    void print(String html, String jobName, Callback callback) {
        release(webView);
        WebView view = new WebView(activity);
        webView = view;
        view.setWebViewClient(
            new WebViewClient() {
                private boolean started;

                @Override
                public void onPageFinished(WebView loaded, String url) {
                    if (started) return;
                    started = true;
                    try {
                        PrintManager manager =
                            (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                        manager.print(
                            jobName,
                            new ReleasingAdapter(
                                view.createPrintDocumentAdapter(jobName),
                                () -> release(view)
                            ),
                            new PrintAttributes.Builder().build()
                        );
                        callback.onStarted();
                    } catch (RuntimeException e) {
                        release(view);
                        callback.onFailed(e);
                    }
                }
            }
        );
        view.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private void release(WebView view) {
        if (view == null || view != webView) return;
        webView = null;
        view.destroy();
    }

    private static final class ReleasingAdapter extends PrintDocumentAdapter {
        private final PrintDocumentAdapter delegate;
        private final Runnable onFinished;

        ReleasingAdapter(PrintDocumentAdapter delegate, Runnable onFinished) {
            this.delegate = delegate;
            this.onFinished = onFinished;
        }

        @Override
        public void onStart() {
            delegate.onStart();
        }

        @Override
        public void onLayout(
            PrintAttributes oldAttributes,
            PrintAttributes newAttributes,
            CancellationSignal cancellationSignal,
            LayoutResultCallback callback,
            Bundle extras
        ) {
            delegate.onLayout(oldAttributes, newAttributes, cancellationSignal, callback, extras);
        }

        @Override
        public void onWrite(
            PageRange[] pages,
            ParcelFileDescriptor destination,
            CancellationSignal cancellationSignal,
            WriteResultCallback callback
        ) {
            delegate.onWrite(pages, destination, cancellationSignal, callback);
        }

        @Override
        public void onFinish() {
            delegate.onFinish();
            onFinished.run();
        }
    }
}
