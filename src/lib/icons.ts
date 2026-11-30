// Icon nét mảnh từ Tabler Icons (giấy phép MIT), nhúng trực tiếp dạng SVG.
import droplet from '@tabler/icons/outline/droplet.svg?raw';
import plant from '@tabler/icons/outline/plant.svg?raw';
import leaf from '@tabler/icons/outline/leaf.svg?raw';
import heartbeat from '@tabler/icons/outline/heartbeat.svg?raw';
import microscope from '@tabler/icons/outline/microscope.svg?raw';
import cpu from '@tabler/icons/outline/cpu.svg?raw';
import atom from '@tabler/icons/outline/atom.svg?raw';
import bolt from '@tabler/icons/outline/bolt.svg?raw';
import building from '@tabler/icons/outline/building.svg?raw';
import flask from '@tabler/icons/outline/flask.svg?raw';
import seedling from '@tabler/icons/outline/seedling.svg?raw';
import school from '@tabler/icons/outline/school.svg?raw';
import usersGroup from '@tabler/icons/outline/users-group.svg?raw';
import userPlus from '@tabler/icons/outline/user-plus.svg?raw';
import activity from '@tabler/icons/outline/activity.svg?raw';
import circleCheck from '@tabler/icons/outline/circle-check.svg?raw';
import calendarEvent from '@tabler/icons/outline/calendar-event.svg?raw';
import buildingBank from '@tabler/icons/outline/building-bank.svg?raw';
import arrowRight from '@tabler/icons/outline/arrow-right.svg?raw';
import arrowUpRight from '@tabler/icons/outline/arrow-up-right.svg?raw';
import menu from '@tabler/icons/outline/menu-2.svg?raw';
import close from '@tabler/icons/outline/x.svg?raw';
import mail from '@tabler/icons/outline/mail.svg?raw';
import world from '@tabler/icons/outline/world.svg?raw';
import fileDescription from '@tabler/icons/outline/file-description.svg?raw';
import database from '@tabler/icons/outline/database.svg?raw';
import code from '@tabler/icons/outline/code.svg?raw';
import presentation from '@tabler/icons/outline/presentation.svg?raw';
import award from '@tabler/icons/outline/award.svg?raw';
import stethoscope from '@tabler/icons/outline/stethoscope.svg?raw';
import pill from '@tabler/icons/outline/pill.svg?raw';
import dna from '@tabler/icons/outline/dna.svg?raw';
import virus from '@tabler/icons/outline/virus.svg?raw';
import brain from '@tabler/icons/outline/brain.svg?raw';
import chevronRight from '@tabler/icons/outline/chevron-right.svg?raw';
import arrowLeft from '@tabler/icons/outline/arrow-left.svg?raw';
import brandLinkedin from '@tabler/icons/outline/brand-linkedin.svg?raw';
import brandGithub from '@tabler/icons/outline/brand-github.svg?raw';
import id from '@tabler/icons/outline/id.svg?raw';
import notebook from '@tabler/icons/outline/notebook.svg?raw';
import shieldCheck from '@tabler/icons/outline/shield-check.svg?raw';
import bulb from '@tabler/icons/outline/bulb.svg?raw';
import puzzle from '@tabler/icons/outline/puzzle.svg?raw';
import affiliate from '@tabler/icons/outline/affiliate.svg?raw';
import heartHandshake from '@tabler/icons/outline/heart-handshake.svg?raw';
import rocket from '@tabler/icons/outline/rocket.svg?raw';
import speakerphone from '@tabler/icons/outline/speakerphone.svg?raw';
import eye from '@tabler/icons/outline/eye.svg?raw';
import target from '@tabler/icons/outline/target.svg?raw';
import fileCertificate from '@tabler/icons/outline/file-certificate.svg?raw';
import type { ContentIcon } from './icon-names';

const contentIcons: Record<ContentIcon, string> = {
  stethoscope,
  pill,
  dna,
  virus,
  brain,
  droplet,
  plant,
  leaf,
  heartbeat,
  microscope,
  cpu,
  atom,
  bolt,
  building,
  flask,
  seedling,
  school,
  'users-group': usersGroup,
  'shield-check': shieldCheck,
  bulb,
  puzzle,
  world,
  affiliate,
  'heart-handshake': heartHandshake,
  rocket,
  speakerphone,
};

export const ICONS = {
  ...contentIcons,
  'user-plus': userPlus,
  activity,
  'circle-check': circleCheck,
  'calendar-event': calendarEvent,
  'building-bank': buildingBank,
  'arrow-right': arrowRight,
  'arrow-left': arrowLeft,
  'brand-linkedin': brandLinkedin,
  'brand-github': brandGithub,
  id,
  notebook,
  'arrow-up-right': arrowUpRight,
  'chevron-right': chevronRight,
  menu,
  close,
  mail,
  'file-description': fileDescription,
  database,
  code,
  presentation,
  award,
  eye,
  target,
  'file-certificate': fileCertificate,
} as const;

export type IconName = keyof typeof ICONS;
