SUMMARY = "N.A.N.A. - Nifty Apparatus for Needless Automation"
DESCRIPTION = "A pixel-art physics puzzle game about silly chain-reaction machines, \
in its native WPE WebKit launcher."
HOMEPAGE = "https://github.com/mariospr/nana-the-game"
LICENSE = "MIT"
LIC_FILES_CHKSUM = "file://LICENSE;md5=52e4930e6284eff9d433092f2139aa67"

# Built from the checkout this layer lives in, as it is (uncommitted changes
# included). The web build must exist first: run "npm run build" there, as
# packaging/yocto/build.sh does (Yocto builds no Node.js here).
inherit externalsrc meson pkgconfig systemd
EXTERNALSRC = "${NANA_TOPDIR}"
EXTERNALSRC_BUILD = "${WORKDIR}/build"
EXTERNALSRC_SYMLINKS = ""
PV = "0.1.0+git"

SRC_URI = "file://nana-kiosk.service"

DEPENDS = "glib-2.0 wpewebkit"

# git ignores dist/, so externalsrc would not notice a new web build; its
# index.html names the content-hashed assets, so it changes with any of them.
NANA_INDEX = "${NANA_TOPDIR}/dist/index.html"
do_configure[file-checksums] += "${NANA_INDEX}:${@os.path.exists(d.getVar('NANA_INDEX'))}"

do_configure:prepend() {
    if [ ! -f "${NANA_INDEX}" ]; then
        bbfatal "No web build in ${NANA_TOPDIR}/dist: run 'npm run build' there first."
    fi
}

do_install:append() {
    install -Dm 0644 ${WORKDIR}/nana-kiosk.service ${D}${systemd_system_unitdir}/nana-kiosk.service
}

FILES:${PN} += "${datadir}/icons ${datadir}/metainfo ${datadir}/licenses"

# nana-kiosk starts the game at boot, full screen on the display, with no
# compositor (WPE's DRM platform); install it only in kiosk images.
PACKAGES =+ "${PN}-kiosk"
FILES:${PN}-kiosk = "${systemd_system_unitdir}/nana-kiosk.service"
# On DRM, WPE reads keyboards through libxkbcommon, which needs the layout
# data; without it WPE crashes on start.
RDEPENDS:${PN}-kiosk = "${PN} xkeyboard-config"
SYSTEMD_PACKAGES = "${PN}-kiosk"
SYSTEMD_SERVICE:${PN}-kiosk = "nana-kiosk.service"

# Sound (Web Audio) goes through GStreamer to ALSA.
RDEPENDS:${PN} = " \
    wpewebkit \
    gstreamer1.0-plugins-base-alsa \
    gstreamer1.0-plugins-base-app \
    gstreamer1.0-plugins-base-audioconvert \
    gstreamer1.0-plugins-base-audioresample \
    gstreamer1.0-plugins-base-volume \
    gstreamer1.0-plugins-good-autodetect \
    gstreamer1.0-plugins-good-audioparsers \
"
