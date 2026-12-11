project('nana', 'c',
  version: '0.1.0',
  license: 'MIT',
  meson_version: '>= 1.0',
  default_options: ['c_std=gnu11', 'warning_level=2'])

app_id = 'org.mariospr.games.NANA'
fs = import('fs')

datadir = get_option('prefix') / get_option('datadir')
gamedir = datadir / 'nana'

subdir('launcher')

# The game itself: the web build in dist/ (npm run build).
if fs.is_dir('dist')
  install_subdir('dist', install_dir: gamedir, strip_directory: true)
else
  warning('dist/ not found: run "npm run build" before installing, or the launcher will have no game to show.')
endif

install_data('data' / app_id + '.desktop', install_dir: datadir / 'applications')
install_data('data' / app_id + '.metainfo.xml', install_dir: datadir / 'metainfo')
install_data('data' / app_id + '.svg', install_dir: datadir / 'icons' / 'hicolor' / 'scalable' / 'apps')
install_data('LICENSE', install_dir: datadir / 'licenses' / 'nana')
