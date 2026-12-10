import {
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class AcceptInvitationDto {
  @IsUUID()
  invitationId!: string;

  @IsString()
  @MinLength(64)
  @MaxLength(64)
  token!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(72)
  password!: string;
}