import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddLicenseTypeToLicenseTable1733222410000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'licenses',
      new TableColumn({
        name: 'licenseType',
        type: 'enum',
        enum: ['normal', 'pro'],
        default: "'normal'",
        isNullable: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('licenses', 'licenseType');
  }
}
