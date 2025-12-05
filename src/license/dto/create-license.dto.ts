import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LicenseType } from '../entities/license.entity';

export class CreateLicenseDto {
  @ApiProperty({
    description: 'The license key to create',
    example: 'ABC123-DEF456-GHI789',
  })
  @IsString()
  @IsNotEmpty()
  licenseKey: string;

  @ApiProperty({
    description: 'Name of the product/theme',
    example: 'My Awesome Theme',
  })
  @IsString()
  @IsNotEmpty()
  productName: string;

  @ApiPropertyOptional({
    description: 'Type of the license',
    enum: LicenseType,
    default: LicenseType.NORMAL,
    example: LicenseType.NORMAL,
  })
  @IsOptional()
  @IsString()
  @IsIn([LicenseType.NORMAL, LicenseType.PRO])
  licenseType?: LicenseType;

  @ApiPropertyOptional({
    description: 'Initial status of the license',
    enum: ['pending', 'active', 'disabled', 'expired'],
    default: 'pending',
  })
  @IsOptional()
  @IsString()
  @IsIn(['pending', 'active', 'disabled', 'expired'])
  status?: string;
}
