import { PartialType } from '@nestjs/mapped-types';
import { IsString, IsOptional, IsIn, IsUrl } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateLicenseDto } from './create-license.dto';

export class UpdateLicenseDto extends PartialType(CreateLicenseDto) {
  @ApiPropertyOptional({
    description: 'Site URL where the license is activated',
    example: 'https://example.com',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  siteUrl?: string;

  @ApiPropertyOptional({
    description: 'License status',
    enum: ['pending', 'active', 'disabled', 'expired'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pending', 'active', 'disabled', 'expired'])
  status?: string;
}
