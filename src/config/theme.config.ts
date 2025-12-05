import { registerAs } from '@nestjs/config';

export default registerAs('theme', () => ({
  version: process.env.THEME_VERSION || '1.1.0',
  slug: process.env.THEME_SLUG || 'my-theme-slug',
  downloadUrl:
    process.env.DOWNLOAD_URL ||
    `https://github.com/Hiepn24/themeeali/releases/download/v${process.env.THEME_VERSION || '1.1.0'}/my-theme-v${process.env.THEME_VERSION || '1.1.0'}.zip`,
  changelogUrl:
    process.env.CHANGELOG_URL || 'http://localhost:3000/changelog.html',
}));
