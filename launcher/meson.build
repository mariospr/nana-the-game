wpe_webkit = dependency('wpe-webkit-2.0', version: '>= 2.54')
wpe_platform = dependency('wpe-platform-2.0', version: '>= 2.54')

executable('nana', 'nana.c',
  dependencies: [wpe_webkit, wpe_platform],
  c_args: [
    '-DNANA_DATADIR="@0@"'.format(gamedir),
    '-DNANA_APP_ID="@0@"'.format(app_id),
  ],
  install: true)
