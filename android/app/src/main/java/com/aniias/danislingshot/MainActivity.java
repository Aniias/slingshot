package com.aniias.danislingshot;

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Shows the game, which lives in the app's assets, on the whole screen, and shows ads when the game asks. */
public class MainActivity extends ComponentActivity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/index.html";
    private WebView web;
    private InterstitialAd full;
    private RewardedAd reward;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        WindowManager.LayoutParams look = getWindow().getAttributes(); look.preferredRefreshRate = 60f; getWindow().setAttributes(look);   // 120 Hz only makes the phone hot
        web = new WebView(this);
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        web.setBackgroundColor(0xFF1C1230);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(true);
        web.setOnLongClickListener(v -> true);   // no text selection while playing
        FrameLayout frame = new FrameLayout(this);
        frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        ViewCompat.setOnApplyWindowInsetsListener(frame, (v, in) -> {   // keep the buttons clear of the camera hole
            Insets c = in.getInsets(WindowInsetsCompat.Type.displayCutout());
            v.setPadding(c.left, c.top, c.right, c.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);   // progress
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        WebViewAssetLoader files = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {return files.shouldInterceptRequest(r.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {return !r.getUrl().toString().startsWith("https://appassets.androidplatform.net/");}
            @Override public void onPageFinished(WebView v, String url) {askConsent();}   // after the game, so the start stays quick
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {recreate(); return true;}   // the page ran out of memory: start it again, progress is saved
        });
        web.addJavascriptInterface(new Bridge(), "App");
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true);
        if (BuildConfig.DEBUG && getIntent().hasExtra("soft")) web.setLayerType(android.view.View.LAYER_TYPE_SOFTWARE, null);   // for the emulator check, whose graphics chip crashes
        web.loadUrl(HOME);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("window.appBack?appBack():false", used -> {if (!"true".equals(used)) moveTaskToBack(true);});
            }
        });
    }
    private boolean adsOn, asked;
    private ConsentInformation consent;
    /** In Europe Google's consent form comes first; ads start only when they may. */
    private void askConsent() {
        if (asked) return; asked = true;
        consent = UserMessagingPlatform.getConsentInformation(this);
        consent.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, e -> {hideBars(); mayStart();}), e -> mayStart());
        if (consent.canRequestAds()) startAds();   // answered on an earlier day
    }
    private void mayStart() {if (consent.canRequestAds() || BuildConfig.DEBUG) startAds();}
    private void startAds() {
        if (adsOn) return; adsOn = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());   // cats and monsters: only ads that suit everybody
        new Thread(() -> MobileAds.initialize(this, st -> runOnUiThread(() -> {loadFull(); loadReward();}))).start();
    }

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
    @Override public void onWindowFocusChanged(boolean on) {super.onWindowFocusChanged(on); if (on) hideBars();}
    @Override protected void onPause() {web.onPause(); super.onPause();}
    @Override protected void onResume() {super.onResume(); web.onResume(); if (shop != null && shop.isReady()) findPurchases();}
    @Override protected void onDestroy() {if (shop != null) shop.endConnection(); web.destroy(); super.onDestroy();}

    // ---------- ads ----------
    private void loadFull() {
        InterstitialAd.load(this, BuildConfig.AD_FULL, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull InterstitialAd a) {full = a;}
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) {full = null;}
        });
    }
    private void loadReward() {
        RewardedAd.load(this, BuildConfig.AD_REWARD, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd a) {reward = a;}
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) {reward = null;}
        });
    }
    // ---------- shop ----------
    private static final int OK = BillingClient.BillingResponseCode.OK;
    private BillingClient shop;
    private final Map<String, ProductDetails> goods = new HashMap<>();
    private List<String> ids = Collections.emptyList();
    private int buying;   // the page's number of the purchase that is on screen, 0 for none

    private void js(String s) {web.post(() -> web.evaluateJavascript(s, null));}
    private void bought(String how) {if (buying > 0) js("appDone(" + buying + "," + how + ")"); buying = 0;}
    private void openShop() {
        if (shop != null) return;
        shop = BillingClient.newBuilder(this).enableAutoServiceReconnection()
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .setListener((r, list) -> runOnUiThread(() -> {
                if (r.getResponseCode() == OK && list != null) {boolean paid = false; for (Purchase p : list) paid |= hand(p); bought(paid ? "'given'" : "false");}
                else {if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) findPurchases(); bought("false");}
            })).build();
        shop.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(@NonNull BillingResult r) {if (r.getResponseCode() == OK) {findGoods(); findPurchases();}}
            @Override public void onBillingServiceDisconnected() {}
        });
    }
    private void findGoods() {
        List<QueryProductDetailsParams.Product> q = new ArrayList<>();
        for (String id : ids) q.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        if (q.isEmpty()) return;
        shop.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(q).build(), (r, found) -> runOnUiThread(() -> {
            if (r.getResponseCode() != OK) return;
            JSONObject prices = new JSONObject();
            for (ProductDetails d : found.getProductDetailsList()) {
                goods.put(d.getProductId(), d);
                ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                try {if (o != null) prices.put(d.getProductId(), o.getFormattedPrice());} catch (JSONException ignored) {}
            }
            js("appPrices(" + prices + ")");
        }));
    }
    /** Finds what was paid but not handed over yet, and what was bought on another phone. */
    private void findPurchases() {
        shop.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, list) -> runOnUiThread(() -> {if (r.getResponseCode() == OK) for (Purchase p : list) hand(p);}));
    }
    private boolean hand(Purchase p) {   // a pending payment is not paid yet; it comes back here when it is
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return false;
        for (String id : p.getProducts()) js("appPaid(" + JSONObject.quote(id) + "," + JSONObject.quote(p.getPurchaseToken()) + "," + p.isAcknowledged() + ")");
        return true;
    }

    private void done(int id, boolean ok) {web.post(() -> web.evaluateJavascript("appDone(" + id + "," + ok + ")", null));}

    private class Bridge {
        @JavascriptInterface public boolean realShop() {return !BuildConfig.DEBUG;}
        /** The page is there; ids: all packs, as a JSON list. */
        @JavascriptInterface public void ready(String all) {
            runOnUiThread(() -> {
                if (BuildConfig.DEBUG) return;
                List<String> l = new ArrayList<>();
                try {JSONArray a = new JSONArray(all); for (int i = 0; i < a.length(); i++) l.add(a.getString(i));} catch (JSONException ignored) {}
                ids = l; openShop();
            });
        }
        @JavascriptInterface public void buy(String id, int n) {
            runOnUiThread(() -> {
                bought("false"); buying = n; ProductDetails d = goods.get(id);
                if (d == null) {if (shop != null && shop.isReady()) findGoods(); bought("false"); return;}
                BillingResult r = shop.launchBillingFlow(MainActivity.this, BillingFlowParams.newBuilder().setProductDetailsParamsList(
                    Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build());
                if (r.getResponseCode() != OK) bought("false");
            });
        }
        /** The goods are saved: coins and lives can be bought again, the rest is confirmed. */
        @JavascriptInterface public void finish(String token, boolean again) {
            runOnUiThread(() -> {
                if (shop == null) return;
                if (again) shop.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(token).build(), (r, t) -> {});
                else shop.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(token).build(), r -> {});
            });
        }
        /** Europe: the player may change the ad consent at any time. */
        @JavascriptInterface public boolean privacyNeeded() {return consent != null && consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;}
        @JavascriptInterface public void privacy() {runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(MainActivity.this, e -> hideBars()));}
        /** Opens the privacy policy in the phone's browser. */
        @JavascriptInterface public void policy() {
            runOnUiThread(() -> {
                try {startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse("https://aniias.github.io/airniias-policy/dani-slingshot.html")));}
                catch (android.content.ActivityNotFoundException ignored) {}
            });
        }
        /** The app's own copy of the progress, next to the one in the page's storage. */
        @JavascriptInterface public void saveText(String t) {getSharedPreferences("game", MODE_PRIVATE).edit().putString("save", t).apply();}
        @JavascriptInterface public String loadText() {return getSharedPreferences("game", MODE_PRIVATE).getString("save", "");}
        /** kind: interstitial or rewarded. Answers true when the reward was earned. No ad ready: answers false at once. */
        @JavascriptInterface public void showAd(String kind, int id) {
            runOnUiThread(() -> {
                final boolean[] earned = {false};
                boolean forReward = "rewarded".equals(kind);
                FullScreenContentCallback end = new FullScreenContentCallback() {
                    @Override public void onAdDismissedFullScreenContent() {finish();}
                    @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) {finish();}
                    private void finish() {if (forReward) loadReward(); else loadFull(); hideBars(); done(id, earned[0]);}
                };
                if (forReward) {
                    RewardedAd a = reward; reward = null;
                    if (a == null) {loadReward(); done(id, false); return;}
                    a.setFullScreenContentCallback(end);
                    a.show(MainActivity.this, item -> earned[0] = true);
                } else {
                    InterstitialAd a = full; full = null;
                    if (a == null) {loadFull(); done(id, false); return;}
                    a.setFullScreenContentCallback(end);
                    a.show(MainActivity.this);
                }
            });
        }
    }
}
