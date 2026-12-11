/*
 * N.A.N.A. launcher: a minimal WPE WebKit shell built on the WPEPlatform API.
 *
 * The game's built files are served from a directory through the custom
 * "nana://game/" URI scheme, so no HTTP server or file:// quirks are needed.
 * For development it can instead load any URL (e.g. the Vite dev server).
 *
 * Keys: F11 toggles fullscreen, Ctrl+Q quits.
 *       With --dev also Ctrl+R reloads and Ctrl+Shift+I opens the inspector.
 */

#include <wpe/webkit.h>
#include <wpe/wpe-platform.h>

#define SCHEME "nana"
#define START_URI SCHEME "://game/index.html"

static GMainLoop *main_loop;
static GFile *content_root;

static gboolean opt_fullscreen;
static gboolean opt_dev;
static char *opt_dir;
static char *opt_url;
static int opt_width = 1520;
static int opt_height = 880;

static const GOptionEntry option_entries[] = {
    { "dir", 'd', 0, G_OPTION_ARG_FILENAME, &opt_dir, "Directory with the built game (default: " NANA_DATADIR ")", "DIR" },
    { "url", 'u', 0, G_OPTION_ARG_STRING, &opt_url, "Load this URL instead of the bundled game (development)", "URL" },
    { "fullscreen", 'f', 0, G_OPTION_ARG_NONE, &opt_fullscreen, "Start in fullscreen", NULL },
    { "dev", 0, 0, G_OPTION_ARG_NONE, &opt_dev, "Enable developer tools (inspector, reload, console to stdout)", NULL },
    { "width", 0, 0, G_OPTION_ARG_INT, &opt_width, "Window width (default: 1520)", "PX" },
    { "height", 0, 0, G_OPTION_ARG_INT, &opt_height, "Window height (default: 880)", "PX" },
    { NULL }
};

static const char *
mime_type_for (const char *path)
{
    static const struct { const char *ext, *mime; } types[] = {
        { ".html", "text/html" },
        { ".js", "text/javascript" },
        { ".mjs", "text/javascript" },
        { ".css", "text/css" },
        { ".json", "application/json" },
        { ".svg", "image/svg+xml" },
        { ".png", "image/png" },
        { ".webp", "image/webp" },
        { ".ogg", "audio/ogg" },
        { ".opus", "audio/ogg" },
        { ".wav", "audio/wav" },
        { ".woff2", "font/woff2" },
        { ".wasm", "application/wasm" },
    };
    for (gsize i = 0; i < G_N_ELEMENTS (types); i++) {
        if (g_str_has_suffix (path, types[i].ext))
            return types[i].mime;
    }
    return "application/octet-stream";
}

static void
finish_with_error (WebKitURISchemeRequest *request, GQuark domain, int code, const char *message)
{
    g_autoptr (GError) error = g_error_new_literal (domain, code, message);
    webkit_uri_scheme_request_finish_error (request, error);
}

/* Serves nana://game/<path> from content_root, never outside of it. */
static void
handle_scheme_request (WebKitURISchemeRequest *request, gpointer user_data G_GNUC_UNUSED)
{
    const char *raw_path = webkit_uri_scheme_request_get_path (request);
    g_autofree char *path = raw_path ? g_uri_unescape_string (raw_path, NULL) : NULL;
    if (!path) {
        finish_with_error (request, G_IO_ERROR, G_IO_ERROR_INVALID_ARGUMENT, "Invalid path");
        return;
    }

    const char *relative = path;
    while (*relative == '/')
        relative++;
    if (!*relative)
        relative = "index.html";

    g_autoptr (GFile) file = g_file_resolve_relative_path (content_root, relative);
    if (!g_file_has_prefix (file, content_root)) {
        finish_with_error (request, G_IO_ERROR, G_IO_ERROR_PERMISSION_DENIED, "Path outside of game directory");
        return;
    }

    g_autoptr (GError) error = NULL;
    g_autoptr (GFileInfo) info = g_file_query_info (file, G_FILE_ATTRIBUTE_STANDARD_SIZE, G_FILE_QUERY_INFO_NONE, NULL, &error);
    g_autoptr (GFileInputStream) stream = info ? g_file_read (file, NULL, &error) : NULL;
    if (!stream) {
        webkit_uri_scheme_request_finish_error (request, error);
        return;
    }

    g_autoptr (WebKitURISchemeResponse) response =
        webkit_uri_scheme_response_new (G_INPUT_STREAM (stream), g_file_info_get_size (info));
    webkit_uri_scheme_response_set_content_type (response, mime_type_for (relative));
    webkit_uri_scheme_request_finish_with_response (request, response);
}

static void
toggle_fullscreen (WPEView *view)
{
    WPEToplevel *toplevel = wpe_view_get_toplevel (view);
    if (!toplevel)
        return;
    if (wpe_toplevel_get_state (toplevel) & WPE_TOPLEVEL_STATE_FULLSCREEN)
        wpe_toplevel_unfullscreen (toplevel);
    else
        wpe_toplevel_fullscreen (toplevel);
}

static gboolean
on_view_event (WPEView *view, WPEEvent *event, WebKitWebView *web_view)
{
    if (wpe_event_get_event_type (event) != WPE_EVENT_KEYBOARD_KEY_DOWN)
        return FALSE;

    WPEModifiers modifiers = wpe_event_get_modifiers (event);
    guint keyval = wpe_event_keyboard_get_keyval (event);

    if (keyval == WPE_KEY_F11) {
        toggle_fullscreen (view);
        return TRUE;
    }

    if (modifiers & WPE_MODIFIER_KEYBOARD_CONTROL) {
        if (keyval == WPE_KEY_q) {
            g_main_loop_quit (main_loop);
            return TRUE;
        }
        if (opt_dev && keyval == WPE_KEY_r) {
            webkit_web_view_reload (web_view);
            return TRUE;
        }
        if (opt_dev && (modifiers & WPE_MODIFIER_KEYBOARD_SHIFT) && keyval == WPE_KEY_I) {
            webkit_web_view_toggle_inspector (web_view);
            return TRUE;
        }
    }
    return FALSE;
}

static void
quit (void)
{
    g_main_loop_quit (main_loop);
}

int
main (int argc, char **argv)
{
    /* WebKit uses a valid program name as the Wayland app id, which matches the .desktop file. */
    g_set_prgname (NANA_APP_ID);
    g_set_application_name ("N.A.N.A.");

    g_autoptr (GOptionContext) options = g_option_context_new ("- N.A.N.A. - Nifty Apparatus for Needless Automation");
    g_option_context_add_main_entries (options, option_entries, NULL);
    g_autoptr (GError) error = NULL;
    if (!g_option_context_parse (options, &argc, &argv, &error)) {
        g_printerr ("%s\n", error->message);
        return 1;
    }

    const char *uri = opt_url;
    if (!uri) {
        const char *dir = opt_dir ? opt_dir : NANA_DATADIR;
        content_root = g_file_new_for_commandline_arg (dir);
        g_autoptr (GFile) index = g_file_get_child (content_root, "index.html");
        if (!g_file_query_exists (index, NULL)) {
            g_printerr ("No game found in %s (did you run 'npm run build'?). Use --dir to point at it.\n", dir);
            return 1;
        }
        uri = START_URI;
    }

    main_loop = g_main_loop_new (NULL, FALSE);

    WebKitWebContext *context = webkit_web_context_get_default ();
    webkit_web_context_register_uri_scheme (context, SCHEME, handle_scheme_request, NULL, NULL);
    WebKitSecurityManager *security = webkit_web_context_get_security_manager (context);
    webkit_security_manager_register_uri_scheme_as_secure (security, SCHEME);
    webkit_security_manager_register_uri_scheme_as_cors_enabled (security, SCHEME);

    WebKitSettings *settings = webkit_settings_new_with_settings (
        "enable-webgl", TRUE,
        "enable-developer-extras", opt_dev,
        "enable-write-console-messages-to-stdout", opt_dev,
        NULL);

    /* The game plays music and sounds: don't wait for a click to allow audio. */
    WebKitWebsitePolicies *policies = webkit_website_policies_new_with_policies ("autoplay", WEBKIT_AUTOPLAY_ALLOW, NULL);

    WebKitWebView *web_view = WEBKIT_WEB_VIEW (g_object_new (WEBKIT_TYPE_WEB_VIEW,
        "web-context", context,
        "settings", settings,
        "website-policies", policies,
        NULL));
    g_object_unref (settings);
    g_object_unref (policies);

    /* Same colour as the game's backdrop, to avoid a white flash on start. */
    WebKitColor backdrop = { 0x1a / 255.0, 0x1c / 255.0, 0x2c / 255.0, 1.0 };
    webkit_web_view_set_background_color (web_view, &backdrop);
    g_signal_connect_swapped (web_view, "close", G_CALLBACK (quit), NULL);

    WPEView *view = webkit_web_view_get_wpe_view (web_view);
    if (!view) {
        g_printerr ("This WPE WebKit build has no WPEPlatform view support.\n");
        return 1;
    }
    g_signal_connect (view, "event", G_CALLBACK (on_view_event), web_view);
    g_signal_connect_swapped (view, "closed", G_CALLBACK (quit), NULL);
    g_signal_connect_swapped (wpe_view_get_display (view), "disconnected", G_CALLBACK (quit), NULL);

    WPEToplevel *toplevel = wpe_view_get_toplevel (view);
    if (toplevel) {
        wpe_toplevel_set_title (toplevel, "N.A.N.A. - Nifty Apparatus for Needless Automation");
        wpe_toplevel_resize (toplevel, opt_width, opt_height);
        if (opt_fullscreen)
            wpe_toplevel_fullscreen (toplevel);
    }

    webkit_web_view_load_uri (web_view, uri);
    g_main_loop_run (main_loop);

    g_object_unref (web_view);
    g_clear_object (&content_root);
    g_main_loop_unref (main_loop);
    return 0;
}
