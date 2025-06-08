import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from 'src/drizzle/schema'
import * as bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'
import { DEFAULT_PAGE_SIZE } from 'src/utils/constant'
import { ResetPasswordDto } from './dto/reset-password.dto'
import { PaginationDto } from 'src/utils/pagination.dto'

@Injectable()
export class UsersService {
  constructor(@Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>) {}

  async create(createUserDto: CreateUserDto) {
    const { password } = createUserDto
    const hashedPassword = password ? await bcrypt.hash(password!, 10) : null
    const existingUsername = await this.findOneByUsername(createUserDto.username)
    const existingEmail = await this.findOneByEmail(createUserDto.email)

    if (existingUsername) {
      throw new HttpException(`Username is already exists`, HttpStatus.CONFLICT)
    } else if (existingEmail) {
      throw new HttpException(`Email is already exists`, HttpStatus.CONFLICT)
    }
    const user = await this.db
      .insert(schema.users)
      .values({
        ...createUserDto,
        password: hashedPassword,
      })
      .returning({
        id: schema.users.id,
        username: schema.users.username,
        email: schema.users.email,
      })

    const profile = await this.db
      .insert(schema.profiles)
      .values({
        institute_id: 1,
        user_id: user[0].id,
      })
      .returning()

    return { ...user[0], profile: profile[0] }
  }

  async findAll(paginationDto: PaginationDto) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const users = await this.db.query.users.findMany({
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: { profile: true },
    })
    return users
  }

  async findOne(id: string) {
    const user = await this.db.query.users.findFirst({
      columns: { password: false },
      where: eq(schema.users.id, id),
      with: { profile: true },
    })
    return user
  }

  async findOneByUsername(username: string) {
    const user = await this.db.query.users.findFirst({
      columns: {
        password: false,
      },
      where: eq(schema.users.username, username),
      with: { profile: true },
    })
    return user
  }

  async findOneByEmail(email: string) {
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.email, email),
    })
    return user
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const updateProfile = await this.db
      .update(schema.profiles)
      .set({
        name: updateUserDto.name,
        phone_number: updateUserDto.phone_number,
        is_student: updateUserDto.is_student,
        institute_id: updateUserDto.institute_id,
        updated_at: new Date(),
      })
      .where(eq(schema.profiles.user_id, id))
      .returning()

    // const updateUser = await this.db
    //   .update(schema.users)
    //   .set({
    //     email: updateUserDto.email,
    //     username: updateUserDto.username,
    //   })
    //   .where(eq(schema.users.id, id))
    //   .returning()

    return updateProfile[0]
  }

  async resetPassword(id: string, resetPasswordDto: ResetPasswordDto) {
    const { new_password, new_password_confirmation, existing_password } = resetPasswordDto
    const user = await this.db.query.users.findFirst({
      where: eq(schema.users.id, id),
    })
    const isPasswordMatch = await bcrypt.compare(existing_password!, user?.password!)

    if (!isPasswordMatch) {
      throw new HttpException('Incorrect existing password.', HttpStatus.BAD_REQUEST)
    }

    if (existing_password == new_password) {
      throw new HttpException(
        'You have already used this password. Please try a new one.',
        HttpStatus.BAD_REQUEST,
      )
    }

    if (new_password != new_password_confirmation) {
      throw new HttpException(
        'New password and new password confirmation must be the same.',
        HttpStatus.BAD_REQUEST,
      )
    }

    const newHashedPassword = await bcrypt.hash(new_password, 10)
    return await this.db
      .update(schema.users)
      .set({
        password: newHashedPassword,
        updated_at: new Date(),
      })
      .where(eq(schema.users.id, id))
  }

  async updateRefreshToken(id: string, hashedRefreshToken) {
    return await this.db
      .update(schema.users)
      .set({
        refresh_token: hashedRefreshToken,
      })
      .where(eq(schema.users.id, id))
  }

  async remove(id: string) {
    const deleteUser = await this.db.delete(schema.users).where(eq(schema.users.id, id)).returning()
    return deleteUser[0]
  }
}
