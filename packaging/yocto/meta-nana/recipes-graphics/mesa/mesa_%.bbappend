FILESEXTRAPATHS:prepend := "${THISDIR}/files:"

# Build hosts with glibc 2.41 or later (mesa-native).
SRC_URI:append = " file://0001-c11-use-the-C-library-once_flag-and-call_once.patch"
