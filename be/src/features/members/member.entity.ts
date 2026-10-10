import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type Role = 'owner' | 'admin' | 'member';

@Entity('board_members')
export class BoardMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'board_id', type: 'integer' })
  boardId: number;

  @Column({ name: 'user_id', type: 'varchar', length: 255 })
  userId: string;

  @Column({ type: 'varchar', length: 10 })
  role: Role;

  @CreateDateColumn({ name: 'joined_at', type: 'timestamptz' })
  joinedAt: Date;
}
