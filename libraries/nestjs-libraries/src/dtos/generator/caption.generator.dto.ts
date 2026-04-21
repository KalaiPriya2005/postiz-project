import { IsIn, IsString, MinLength } from 'class-validator';

export class CaptionGeneratorDto {
    @IsString()
    @MinLength(2)
    topic: string;

    @IsString()
    @IsIn(['professional', 'casual', 'marketing'])
    tone: 'professional' | 'casual' | 'marketing';
}
