SUMMARY = "N.A.N.A. kiosk image"
DESCRIPTION = "Boots straight into N.A.N.A., full screen through WPE WebKit's \
DRM platform: no compositor, no desktop. SSH stays on for maintenance."
LICENSE = "MIT"

# Moonforge's image: read-only root filesystem, /etc overlay and persistent
# data on /data, splash screen.
inherit moonforge-image

# The demos configuration adds Weston to every image: not this one.
IMAGE_FEATURES:remove = "weston"
IMAGE_FEATURES += "ssh-server-dropbear"

IMAGE_INSTALL = " \
    packagegroup-core-boot \
    nana \
    nana-kiosk \
    kernel-modules \
    alsa-utils-aplay \
    alsa-utils-amixer \
"
