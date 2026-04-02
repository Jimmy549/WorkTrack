import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { User } from '../modules/users/schemas/user.schema';

async function seedUsers() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userModel = app.get<Model<User>>(getModelToken(User.name));

  const dummyUsers = [
    {
      fullName: 'Admin User',
      email: 'admin@test.com',
      password: await bcrypt.hash('password123', 10),
      role: 'admin',
      isActive: true,
    },
    {
      fullName: 'Manager User',
      email: 'manager@test.com',
      password: await bcrypt.hash('password123', 10),
      role: 'manager',
      isActive: true,
    },
    {
      fullName: 'Employee User',
      email: 'employee@test.com',
      password: await bcrypt.hash('password123', 10),
      role: 'employee',
      isActive: true,
    },
  ];

  for (const user of dummyUsers) {
    const exists = await userModel.findOne({ email: user.email });
    if (!exists) {
      await userModel.create(user);
      console.log(`✓ Created user: ${user.email}`);
    } else {
      console.log(`- User already exists: ${user.email}`);
    }
  }

  console.log('\n✓ Seeding completed!');
  await app.close();
}

seedUsers().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
