project('nana', 'c',
  version: '0.1.0',
  license: 'GPL-3.0-or-later',
  meson_version: '>= 1.0',
  default_options: ['c_std=gnu11', 'warning_level=2'])

wpe_webkit = dependency('wpe-webkit-2.0', version: '>= 2.54')
wpe_platform = dependency('wpe-platform-2.0', version: '>= 2.54')

datadir = get_option('prefix') / get_option('datadir') / 'nana'

executable('nana', 'nana.c',
  dependencies: [wpe_webkit, wpe_platform],
  c_args: ['-DNANA_DATADIR="@0@"'.format(datadir)],
  install: true)
