import { IsString, IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckLicenseDto {
  @ApiProperty({
    description: 'The license key to check',
    example: 'ABC123-DEF456-GHI789',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiProperty({
    description: 'Site URL to check the license for',
    example: 'https://example.com',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^https?:\/\/.+$/, { message: 'siteUrl must be a valid URL starting with http:// or https://' })
  siteUrl: string;

  @ApiProperty({
    description: 'Current theme version (optional, used for update checks)',
    example: '1.0.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  currentVersion?: string;
}
