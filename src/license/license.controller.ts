import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { LicenseService } from './license.service';
import type { ThemeDetails } from './license.service';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { CheckLicenseDto } from './dto/check-license.dto';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpgradeLicenseNewPurchaseDto } from './dto/upgrade-license-new-purchase.dto';

@Controller('license')
@ApiTags('license')
@UseGuards(ThrottlerGuard)
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}

  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a license for a specific site' })
  @ApiResponse({
    status: 200,
    description: 'License activated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Theme activated successfully.' },
        status: { type: 'string', example: 'active' },
        licenseType: { type: 'string', enum: ['normal', 'pro'], example: 'normal' },
        productName: { type: 'string', example: 'My Awesome Theme' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'License key not found' })
  @ApiResponse({
    status: 403,
    description: 'License disabled or activated on another domain',
  })
  @ApiResponse({
    status: 409,
    description: 'License already activated on another domain',
  })
  activateLicense(@Body() activateDto: ActivateLicenseDto) {
    return this.licenseService.activate(activateDto);
  }

  @Post('check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check if a license is valid for a specific site' })
  @ApiResponse({
    status: 200,
    description: 'License validation result',
    schema: {
      type: 'object',
      properties: {
        valid: { type: 'boolean', example: true },
        licenseType: { type: 'string', enum: ['normal', 'pro'], example: 'normal' },
        productName: { type: 'string', example: 'My Awesome Theme' },
        siteUrl: { type: 'string', example: 'https://example.com' },
      },
    },
  })
  checkLicense(@Body() checkDto: CheckLicenseDto) {
    return this.licenseService.check(checkDto);
  }

  @Post('update-check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get update information for theme' })
  @ApiResponse({
    status: 200,
    description: 'Update information',
    schema: {
      type: 'object',
      properties: {
        new_version: { type: 'string', example: '1.1.0' },
        package: {
          type: 'string',
          example: 'https://example.com/download/theme.zip',
        },
        url: { type: 'string', example: 'https://example.com/changelog.html' },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Invalid or inactive license' })
  getUpdateInfo(@Body() checkDto: CheckLicenseDto) {
    return this.licenseService.getUpdateInfo(checkDto);
  }

  @Post('theme-details')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get detailed theme information' })
  @ApiResponse({
    status: 200,
    description: 'Theme details',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'My Awesome Theme' },
        slug: { type: 'string', example: 'my-theme-slug' },
        version: { type: 'string', example: '1.1.0' },
        author: { type: 'string', example: 'Your Name' },
        is_pro: { type: 'boolean', example: false },
        features: {
          type: 'array',
          items: { type: 'string' },
          example: ['Basic layout', 'Responsive design', 'SEO optimized']
        },
        sections: {
          type: 'object',
          properties: {
            description: { type: 'string' },
            changelog: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Invalid or inactive license' })
  getThemeDetails(@Body() checkDto: CheckLicenseDto): Promise<ThemeDetails> {
    return this.licenseService.getThemeDetails(checkDto);
  }

  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new license' })
  @ApiResponse({
    status: 201,
    description: 'License created successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'License created successfully' },
        license: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            licenseKey: { type: 'string' },
            productName: { type: 'string' },
            licenseType: { type: 'string', enum: ['normal', 'pro'] },
            status: { type: 'string' },
            createdAt: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 409, description: 'License key already exists' })
  createLicense(@Body() createDto: CreateLicenseDto) {
    return this.licenseService.createLicense(createDto);
  }

  @Post('upgrade')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upgrade a normal license to pro' })
  @ApiResponse({
    status: 200,
    description: 'License upgraded successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'License upgraded to Pro successfully' },
        oldType: { type: 'string', example: 'normal' },
        newType: { type: 'string', example: 'pro' },
        upgradeType: { type: 'string', example: 'evolution', enum: ['evolution', 'new_purchase'] },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid upgrade request' })
  @ApiResponse({ status: 404, description: 'License not found' })
  upgradeLicense(@Body() body: { licenseKey: string; siteUrl: string }) {
    return this.licenseService.upgradeToPro(body.licenseKey, body.siteUrl);
  }

  @Post('upgrade-new-purchase')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upgrade to Pro using a new license purchase (replace old license)' })
  @ApiResponse({
    status: 200,
    description: 'License upgraded successfully with new purchase',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'License upgraded to Pro successfully with new purchase' },
        oldLicense: {
          type: 'object',
          properties: {
            licenseKey: { type: 'string' },
            licenseType: { type: 'string' },
            status: { type: 'string' },
          },
        },
        newLicense: {
          type: 'object',
          properties: {
            licenseKey: { type: 'string' },
            licenseType: { type: 'string' },
            status: { type: 'string' },
            productName: { type: 'string' },
          },
        },
        upgradeType: { type: 'string', example: 'new_purchase' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid upgrade request' })
  @ApiResponse({ status: 404, description: 'License not found' })
  @ApiResponse({ status: 409, description: 'New Pro license already activated elsewhere' })
  upgradeLicenseNewPurchase(@Body() upgradeDto: UpgradeLicenseNewPurchaseDto) {
    return this.licenseService.upgradeToProNewPurchase(
      upgradeDto.oldLicenseKey,
      upgradeDto.newProLicenseKey,
      upgradeDto.siteUrl
    );
  }

  @Post('deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate license from a site' })
  @ApiResponse({
    status: 200,
    description: 'License deactivated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'License deactivated successfully' },
        licenseKey: { type: 'string', example: 'ABC123-DEF456' },
        siteUrl: { type: 'string', example: 'https://example.com' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'License not found' })
  deactivateLicense(@Body() body: { licenseKey: string; siteUrl: string }) {
    return this.licenseService.deactivateLicense(body.licenseKey, body.siteUrl);
  }

  @Post('create-test-license')
  @HttpCode(HttpStatus.OK)
  createTestLicense() {
    return this.licenseService.createTestLicense();
  }

  @Post('create-test-pro-license')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create a test Pro license for development' })
  createTestProLicense() {
    return this.licenseService.createTestProLicense();
  }
}
