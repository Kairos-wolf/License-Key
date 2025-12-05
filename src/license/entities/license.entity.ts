import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

export enum LicenseType {
  NORMAL = 'normal',
  PRO = 'pro',
}

@Entity('licenses')
export class License {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  licenseKey: string;

  @Column('varchar', { nullable: true })
  siteUrl: string | null;

  @Column({ default: 'pending' })
  status: string;

  @Column()
  productName: string;

  @Column({
    type: 'enum',
    enum: ['normal', 'pro'],
    default: 'normal',
  })
  licenseType: string;

  @CreateDateColumn()
  createdAt: Date;
}
