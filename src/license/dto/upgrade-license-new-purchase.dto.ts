import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpgradeLicenseNewPurchaseDto {
  @ApiProperty({
    description: 'Current license key to be replaced',
    example: 'ABC123-DEF456-GHI789',
  })
  @IsString()
  @IsNotEmpty()
  oldLicenseKey: string;

  @ApiProperty({
    description: 'New Pro license key to activate',
    example: 'PRO123-XYZ456-ABC789',
  })
  @IsString()
  @IsNotEmpty()
  newProLicenseKey: string;

  @ApiProperty({
    description: 'Site URL where the upgrade is happening',
    example: 'https://example.com',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^https?:\/\/.+$/, { message: 'siteUrl must be a valid URL starting with http:// or https://' })
  siteUrl: string;
}
