import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ActivateLicenseDto {
  @ApiProperty({
    description: 'The license key to activate',
    example: 'ABC123-DEF456-GHI789',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiProperty({
    description: 'Site URL to activate the license for',
    example: 'https://example.com',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^https?:\/\/.+$/, { message: 'siteUrl must be a valid URL starting with http:// or https://' })
  siteUrl: string;
}
