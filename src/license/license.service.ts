import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { License, LicenseType } from './entities/license.entity';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { CheckLicenseDto } from './dto/check-license.dto';
import { CreateLicenseDto } from './dto/create-license.dto';

function versionCompare(version1: string, version2: string): number {
  const v1 = version1.split('.').map(Number);
  const v2 = version2.split('.').map(Number);

  for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
    const part1 = v1[i] || 0;
    const part2 = v2[i] || 0;

    if (part1 > part2) return 1;
    if (part1 < part2) return -1;
  }

  return 0;
}

export interface ThemeDetails {
  name: string;
  slug: string;
  version: string;
  author: string;
  homepage: string;
  download_link: string;
  sections: {
    description: string;
    changelog: string;
  };
  changelog_url: string;
  banners: {
    low: string;
    high: string;
  };
  is_pro?: boolean;
  features?: string[];
}

@Injectable()
export class LicenseService {
  private readonly themeDetailsObject: ThemeDetails;

  private normalThemeDetails: ThemeDetails;
  private proThemeDetails: ThemeDetails;

  constructor(
    @InjectRepository(License)
    private licenseRepository: Repository<License>,
    private configService: ConfigService,
  ) {
    const themeVersion = this.configService.get<string>('theme.version') || '1.1.0';
    const themeSlug = this.configService.get<string>('theme.slug') || 'my-theme-slug';
    const downloadUrl = this.configService.get<string>('theme.downloadUrl') || '';
    const changelogUrl = this.configService.get<string>('theme.changelogUrl') || '';

    this.normalThemeDetails = {
      name: 'My Awesome Theme',
      slug: themeSlug,
      version: themeVersion,
      author: 'Your Name',
      homepage: 'https://your-server.com/my-theme',
      download_link: downloadUrl,
      sections: {
        description: 'Mô tả chi tiết về theme thường. Bao gồm các tính năng cơ bản.',
        changelog: `<h4>Phiên bản ${themeVersion}</h4><ul><li>Fix: Lỗi hiển thị A.</li><li>Add: Tính năng mới B.</li></ul>`,
      },
      changelog_url: changelogUrl,
      banners: {
        low: 'https://your-server.com/assets/banner-772x250.jpg',
        high: 'https://your-server.com/assets/banner-1544x500.jpg',
      },
      is_pro: false,
      features: ['Basic layout', 'Responsive design', 'SEO optimized']
    };

    this.proThemeDetails = {
      name: 'My Awesome Theme Pro',
      slug: `${themeSlug}-pro`,
      version: themeVersion,
      author: 'Your Name',
      homepage: 'https://your-server.com/my-theme-pro',
      download_link: downloadUrl.replace('.zip', '-pro.zip'),
      sections: {
        description: 'Mô tả chi tiết về theme Pro. Bao gồm tất cả tính năng nâng cao và premium.',
        changelog: `<h4>Phiên bản ${themeVersion} Pro</h4><ul><li>Fix: Lỗi hiển thị A.</li><li>Add: Tính năng mới B.</li><li>Add: Premium features C, D, E.</li></ul>`,
      },
      changelog_url: changelogUrl,
      banners: {
        low: 'https://your-server.com/assets/banner-pro-772x250.jpg',
        high: 'https://your-server.com/assets/banner-pro-1544x500.jpg',
      },
      is_pro: true,
      features: ['Basic layout', 'Responsive design', 'SEO optimized', 'Advanced widgets', 'Premium support', 'Custom CSS', 'Multiple layouts', 'Analytics integration']
    };

    this.themeDetailsObject = this.normalThemeDetails;
  }

  async activate(activateDto: ActivateLicenseDto) {
    const { licenseKey, siteUrl } = activateDto;

    const license = await this.licenseRepository.findOne({
      where: { licenseKey },
    });

    if (!license) {
      throw new HttpException('License key not found.', HttpStatus.NOT_FOUND);
    }

    if (license.status === 'disabled') {
      throw new HttpException(
        'License has been disabled.',
        HttpStatus.FORBIDDEN,
      );
    }

    if (license.siteUrl && license.siteUrl !== siteUrl) {
      throw new HttpException(
        'Key activated on another domain.',
        HttpStatus.CONFLICT,
      );
    }

    license.siteUrl = siteUrl;
    license.status = 'active';
    await this.licenseRepository.save(license);

    return {
      success: true,
      message: 'Theme activated successfully.',
      status: license.status,
      licenseType: license.licenseType,
      productName: license.productName,
    };
  }

  async check(checkDto: CheckLicenseDto) {
    const { licenseKey, siteUrl } = checkDto;

    const license = await this.licenseRepository.findOne({
      where: { licenseKey, siteUrl, status: 'active' },
    });

    if (license) {
      return {
        valid: true,
        licenseType: license.licenseType,
        productName: license.productName,
        siteUrl: license.siteUrl
      };
    } else {
      return { valid: false };
    }
  }

  private async validateLicense(
    checkDto: CheckLicenseDto,
  ): Promise<License | null> {
    const { licenseKey, siteUrl } = checkDto;
    const license = await this.licenseRepository.findOne({
      where: { licenseKey, siteUrl, status: 'active' },
    });
    return license;
  }

  async getUpdateInfo(checkDto: CheckLicenseDto) {
    const license = await this.validateLicense(checkDto);

    if (!license) {
      throw new HttpException(
        'Invalid or inactive license key for this site.',
        HttpStatus.FORBIDDEN,
      );
    }

    const latestVersion = this.configService.get<string>('theme.version') || '1.1.0';
    const currentVersion = checkDto.currentVersion || '0.0.0';

    const versionDiff = versionCompare(latestVersion, currentVersion);

    if (versionDiff > 0) {
      return {
        new_version: latestVersion,
        package: this.configService.get<string>('theme.downloadUrl'),
        url: this.configService.get<string>('theme.changelogUrl'),
        has_update: true,
        current_version: currentVersion,
        latest_version: latestVersion,
      };
    }

    return {
      has_update: false,
      current_version: currentVersion,
      latest_version: latestVersion,
      message: 'You are using the latest version.',
    };
  }

  async getThemeDetails(checkDto: CheckLicenseDto) {
    const license = await this.validateLicense(checkDto);

    if (!license) {
      throw new HttpException(
        'Invalid or inactive license key for this site.',
        HttpStatus.FORBIDDEN,
      );
    }

    return license.licenseType === LicenseType.PRO
      ? this.proThemeDetails
      : this.normalThemeDetails;
  }

  async createLicense(createDto: CreateLicenseDto) {
    const license = new License();
    license.licenseKey = createDto.licenseKey;
    license.productName = createDto.productName;
    license.licenseType = createDto.licenseType || LicenseType.NORMAL;
    license.status = createDto.status || 'pending';

    try {
      await this.licenseRepository.save(license);
      return {
        message: 'License created successfully',
        license: {
          id: license.id,
          licenseKey: license.licenseKey,
          productName: license.productName,
          licenseType: license.licenseType,
          status: license.status,
          createdAt: license.createdAt
        }
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new HttpException('License key already exists', HttpStatus.CONFLICT);
      }
      throw error;
    }
  }

  async createTestLicense() {
    const license = new License();
    license.licenseKey = 'test-normal-license-abcdefghijklmnopqrstuvwx'; // 44 chars
    license.siteUrl = 'http://localhost';
    license.status = 'active';
    license.productName = 'My Theme';
    license.licenseType = LicenseType.NORMAL;

    try {
      await this.licenseRepository.save(license);
      return {
        message: 'Test license created successfully',
        licenseKey: license.licenseKey,
        licenseType: license.licenseType
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return {
          message: 'Test license already exists',
          licenseKey: license.licenseKey,
          licenseType: LicenseType.NORMAL
        };
      }
      throw error;
    }
  }

  async upgradeToPro(licenseKey: string, siteUrl: string) {
    const license = await this.licenseRepository.findOne({
      where: { licenseKey, siteUrl, status: 'active' },
    });

    if (!license) {
      throw new HttpException('License not found or inactive', HttpStatus.NOT_FOUND);
    }

    if (license.licenseType === LicenseType.PRO) {
      return {
        success: false,
        message: 'License is already Pro',
        currentType: license.licenseType,
      };
    }

    const oldType = license.licenseType;
    license.licenseType = LicenseType.PRO;
    await this.licenseRepository.save(license);

    return {
      success: true,
      message: 'License upgraded to Pro successfully',
      oldType: oldType,
      newType: license.licenseType,
      licenseKey: license.licenseKey,
      productName: license.productName,
      upgradeType: 'evolution',
    };
  }

  async upgradeToProNewPurchase(oldLicenseKey: string, newProLicenseKey: string, siteUrl: string) {
    const oldLicense = await this.licenseRepository.findOne({
      where: { licenseKey: oldLicenseKey, siteUrl, status: 'active' },
    });

    if (!oldLicense) {
      throw new HttpException('Current license not found or inactive', HttpStatus.NOT_FOUND);
    }

    const newProLicense = await this.licenseRepository.findOne({
      where: { licenseKey: newProLicenseKey },
    });

    if (!newProLicense) {
      throw new HttpException('New Pro license key not found', HttpStatus.NOT_FOUND);
    }

    if (newProLicense.licenseType !== LicenseType.PRO) {
      throw new HttpException('New license key is not a Pro license', HttpStatus.BAD_REQUEST);
    }

    if (newProLicense.siteUrl && newProLicense.siteUrl !== siteUrl) {
      throw new HttpException('New Pro license is already activated on another domain', HttpStatus.CONFLICT);
    }

    oldLicense.siteUrl = null;
    oldLicense.status = 'inactive';
    await this.licenseRepository.save(oldLicense);

    newProLicense.siteUrl = siteUrl;
    newProLicense.status = 'active';
    await this.licenseRepository.save(newProLicense);

    return {
      success: true,
      message: 'License upgraded to Pro successfully with new purchase',
      oldLicense: {
        licenseKey: oldLicense.licenseKey,
        licenseType: oldLicense.licenseType,
        status: oldLicense.status,
      },
      newLicense: {
        licenseKey: newProLicense.licenseKey,
        licenseType: newProLicense.licenseType,
        status: newProLicense.status,
        productName: newProLicense.productName,
      },
      upgradeType: 'new_purchase',
    };
  }

  async deactivateLicense(licenseKey: string, siteUrl: string) {
    const license = await this.licenseRepository.findOne({
      where: { licenseKey, siteUrl, status: 'active' },
    });

    if (!license) {
      throw new HttpException('License not found or already inactive', HttpStatus.NOT_FOUND);
    }

    license.siteUrl = null;
    license.status = 'inactive';
    await this.licenseRepository.save(license);

    return {
      success: true,
      message: 'License deactivated successfully',
      licenseKey: license.licenseKey,
      siteUrl: siteUrl,
      licenseType: license.licenseType,
    };
  }

  async createTestProLicense() {
    const license = new License();
    license.licenseKey = 'test-pro-license-abcdefghijklmnopqrstuvwxyz123'; // 48 chars
    license.siteUrl = 'http://localhost';
    license.status = 'active';
    license.productName = 'My Theme Pro';
    license.licenseType = LicenseType.PRO;

    try {
      await this.licenseRepository.save(license);
      return {
        message: 'Test Pro license created successfully',
        licenseKey: license.licenseKey,
        licenseType: license.licenseType
      };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return {
          message: 'Test Pro license already exists',
          licenseKey: license.licenseKey,
          licenseType: LicenseType.PRO
        };
      }
      throw error;
    }
  }
}
