import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('board_columns')
export class BoardColumn {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'board_id', type: 'integer' })
  boardId: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'integer' })
  position: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
