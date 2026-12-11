package br.mesadnd.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * ▸ COMO FUNCIONA
 * O aplicativo é uma janela de navegador (WebView) que abre a página do programa, guardada dentro do próprio APK (assets/index.html).
 * Para o armazenamento (fichas, campanhas, mapas) não se perder, a página é aberta sempre no mesmo endereço fictício
 * https://appassets.local/index.html; o aplicativo "responde" a esse endereço com o arquivo de dentro do APK (shouldInterceptRequest).
 * Três coisas que o navegador comum faz sozinho e aqui precisam de ajuda:
 *   1) escolher arquivo (importar backup, imagem de mapa)  -> onShowFileChooser
 *   2) baixar arquivo (backup, PDF)                        -> DownloadListener + ponte JavaScript + janela "Salvar como" do Android
 *   3) botão Voltar                                        -> onBackPressed
 */
public class MainActivity extends Activity {

    static final String HOST = "appassets.local";
    static final String HOME = "https://" + HOST + "/index.html";
    static final int PEDIDO_ARQUIVO = 1;
    static final int PEDIDO_SALVAR = 2;

    WebView web;
    ValueCallback<Uri[]> seletor;   // espera a resposta do seletor de arquivos
    byte[] paraSalvar;              // bytes aguardando o usuário escolher onde salvar

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        // barra de status e de navegação em marrom escuro, combinando com o tema do programa
        getWindow().setStatusBarColor(0xFF2A1D12);
        getWindow().setNavigationBarColor(0xFF2A1D12);

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);        // o programa inteiro é JavaScript
        s.setDomStorageEnabled(true);        // localStorage: onde ficam fichas e campanhas
        s.setDatabaseEnabled(true);          // IndexedDB: onde ficam as imagens dos mapas
        s.setAllowFileAccess(false);
        s.setBuiltInZoomControls(false);
        s.setSupportMultipleWindows(false);  // window.open abre na mesma janela (use Voltar para retornar)

        web.addJavascriptInterface(new Ponte(), "AndroidApp");

        web.setWebViewClient(new WebViewClient() {
            // Entrega a página que está dentro do APK quando o endereço fictício é pedido.
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) {
                    String p = u.getPath();
                    if (p == null || p.equals("") || p.equals("/") || p.equals("/index.html")) {
                        try {
                            return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                        } catch (IOException e) { /* cai para o 404 abaixo */ }
                    }
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                            new ByteArrayInputStream(new byte[0]));
                }
                return null; // qualquer outro endereço (ex.: fontes) é carregado normalmente pela internet
            }

            // Links para fora do programa abrem no navegador do celular.
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* sem navegador */ }
                return true;
            }

            // Anota o nome do arquivo de cada download iniciado pelo programa (o WebView nem sempre o repassa).
            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript(
                    "(function(){if(window.__dlHook)return;window.__dlHook=1;"
                    + "var c=HTMLAnchorElement.prototype.click;"
                    + "HTMLAnchorElement.prototype.click=function(){if(this.download)window.__dl=this.download;return c.apply(this,arguments)};"
                    + "var d=EventTarget.prototype.dispatchEvent;"
                    + "EventTarget.prototype.dispatchEvent=function(e){if(this instanceof HTMLAnchorElement&&this.download)window.__dl=this.download;return d.call(this,e)};})();"
                    + "(function(){if(window.__prHook)return;window.__prHook=1;window.print=function(){AndroidApp.imprimir()};})();",
                    null);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            // Escolher arquivo (<input type="file">): abre o seletor do Android.
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (seletor != null) seletor.onReceiveValue(null);
                seletor = cb;
                try {
                    startActivityForResult(p.createIntent(), PEDIDO_ARQUIVO);
                } catch (Exception e) {
                    seletor = null;
                    return false;
                }
                return true;
            }
        });

        // Downloads: o programa gera arquivos na hora (blob:), então lemos o conteúdo pela página e entregamos à ponte.
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String disp, String mime, long len) {
                if (!url.startsWith("blob:")) {
                    // download comum: entrega ao navegador do celular
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
                    return;
                }
                String tipo = (mime == null || mime.length() == 0) ? "application/octet-stream" : mime;
                web.evaluateJavascript(
                    "(function(){var x=new XMLHttpRequest();x.open('GET','" + url + "',true);x.responseType='blob';"
                    + "x.onload=function(){var r=new FileReader();r.onloadend=function(){"
                    + "AndroidApp.salvar(window.__dl||'','" + tipo.replace("'", "") + "',r.result);window.__dl='';};"
                    + "r.readAsDataURL(x.response);};x.send();})();",
                    null);
            }
        });

        if (b == null) web.loadUrl(HOME); else web.restoreState(b);
    }

    /** Funções que a página pode chamar (AndroidApp.salvar e AndroidApp.imprimir). */
    class Ponte {
        // IMPRIMIR: o WebView ignora window.print(), então abrimos o serviço de impressão do Android com o conteúdo da tela.
        // Nele dá para escolher uma impressora ou "Salvar como PDF". A página usa o mesmo estilo de impressão do navegador
        // (some com abas e botões e imprime só a aba aberta).
        @JavascriptInterface
        public void imprimir() {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        PrintDocumentAdapter ad = web.createPrintDocumentAdapter("Mesa de D&D");
                        PrintAttributes at = new PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                .build();
                        pm.print("Mesa de D&D", ad, at);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Não foi possível abrir a impressão neste aparelho.", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void salvar(String nome, String mime, String dataUrl) {
            try {
                int i = dataUrl.indexOf("base64,");
                paraSalvar = Base64.decode(dataUrl.substring(i + 7), Base64.DEFAULT);
            } catch (Exception e) {
                paraSalvar = null;
            }
            final String n = nomeFinal(nome, mime);
            final String m = mime;
            runOnUiThread(new Runnable() {
                public void run() {
                    if (paraSalvar == null) {
                        Toast.makeText(MainActivity.this, "Não foi possível gerar o arquivo.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    // Janela "Salvar como" do Android: o usuário escolhe a pasta (não precisa de permissão).
                    Intent it = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    it.addCategory(Intent.CATEGORY_OPENABLE);
                    it.setType(m);
                    it.putExtra(Intent.EXTRA_TITLE, n);
                    try {
                        startActivityForResult(it, PEDIDO_SALVAR);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Este aparelho não permite salvar arquivos.", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }

    // Se a página não informou o nome do arquivo, deduz pelo tipo.
    static String nomeFinal(String nome, String mime) {
        if (nome != null && nome.length() > 0) return nome;
        if (mime != null && mime.contains("json")) return "backup-mesa-dnd.json";
        if (mime != null && mime.contains("pdf")) return "mesa-dnd.pdf";
        return "arquivo-mesa-dnd";
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        super.onActivityResult(pedido, resultado, dados);
        if (pedido == PEDIDO_ARQUIVO) {
            if (seletor != null) {
                Uri[] r = null;
                if (resultado == RESULT_OK && dados != null) {
                    r = WebChromeClient.FileChooserParams.parseResult(resultado, dados);
                }
                seletor.onReceiveValue(r);
                seletor = null;
            }
        } else if (pedido == PEDIDO_SALVAR) {
            if (resultado == RESULT_OK && dados != null && dados.getData() != null && paraSalvar != null) {
                OutputStream o = null;
                try {
                    o = getContentResolver().openOutputStream(dados.getData());
                    o.write(paraSalvar);
                    Toast.makeText(this, "Arquivo salvo.", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(this, "Erro ao salvar o arquivo.", Toast.LENGTH_LONG).show();
                } finally {
                    if (o != null) {
                        try { o.close(); } catch (IOException e) { }
                    }
                }
            }
            paraSalvar = null;
        }
    }

    // Voltar: primeiro volta nas telas do programa (abas); só depois fecha o aplicativo.
    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
}
