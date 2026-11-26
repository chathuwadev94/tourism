import * as migration_20261126_055637_initial from './20261126_055637_initial';
import * as migration_20261126_065452_hero_slider from './20261126_065452_hero_slider';
import * as migration_20261126_065456_remove_single_hero from './20261126_065456_remove_single_hero';
import * as migration_20261126_070529_home_page_builder from './20261126_070529_home_page_builder';
import * as migration_20261126_070542_move_hero_to_home_page from './20261126_070542_move_hero_to_home_page';
import * as migration_20261126_073111_pages_builder from './20261126_073111_pages_builder';
import * as migration_20261126_073127_remove_home_global from './20261126_073127_remove_home_global';
import * as migration_20261126_110705_design_theme from './20261126_110705_design_theme';

export const migrations = [
  {
    up: migration_20261126_055637_initial.up,
    down: migration_20261126_055637_initial.down,
    name: '20261126_055637_initial',
  },
  {
    up: migration_20261126_065452_hero_slider.up,
    down: migration_20261126_065452_hero_slider.down,
    name: '20261126_065452_hero_slider',
  },
  {
    up: migration_20261126_065456_remove_single_hero.up,
    down: migration_20261126_065456_remove_single_hero.down,
    name: '20261126_065456_remove_single_hero',
  },
  {
    up: migration_20261126_070529_home_page_builder.up,
    down: migration_20261126_070529_home_page_builder.down,
    name: '20261126_070529_home_page_builder',
  },
  {
    up: migration_20261126_070542_move_hero_to_home_page.up,
    down: migration_20261126_070542_move_hero_to_home_page.down,
    name: '20261126_070542_move_hero_to_home_page',
  },
  {
    up: migration_20261126_073111_pages_builder.up,
    down: migration_20261126_073111_pages_builder.down,
    name: '20261126_073111_pages_builder',
  },
  {
    up: migration_20261126_073127_remove_home_global.up,
    down: migration_20261126_073127_remove_home_global.down,
    name: '20261126_073127_remove_home_global',
  },
  {
    up: migration_20261126_110705_design_theme.up,
    down: migration_20261126_110705_design_theme.down,
    name: '20261126_110705_design_theme'
  },
];
