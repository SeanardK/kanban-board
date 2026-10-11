import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Role } from './member.entity.js';

@Entity('board_invitations')
export class Invitation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'board_id', type: 'integer' })
  boardId: number;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 10 })
  role: Role;

  @Column({ name: 'invited_by', type: 'varchar', length: 255 })
  invitedBy: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
