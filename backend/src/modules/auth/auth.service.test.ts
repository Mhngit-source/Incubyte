import { registerUser, loginUser } from './auth.service';
import { prisma } from '../../config/db';

describe('Auth Service - Register', () => {
    beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should register a new user and hash the password', async () => {
    const email = 'test@example.com';
    const password = 'plaintextpassword';

    const user = await registerUser(email, password);

    expect(user).toBeDefined();
    expect(user.email).toBe(email);
    expect(user.password).not.toBe(password);
    
    const dbUser = await prisma.user.findUnique({ where: { email } });
    expect(dbUser).not.toBeNull();
  });

  it('should throw an error if the email already exists', async () => {
    const email = 'test@example.com';
    const password = 'plaintextpassword';

    await registerUser(email, password);

    await expect(registerUser(email, password)).rejects.toThrow(
      'Email already exists'
    );
  });
});

describe('Auth Service - Login', () => {
    beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await registerUser('login@example.com', 'password123');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return a JWT token for valid credentials', async () => {
    const token = await loginUser('login@example.com', 'password123');
    
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3); // A JWT has 3 parts
  });

  it('should throw an error for an invalid email', async () => {
    await expect(loginUser('wrong@example.com', 'password123')).rejects.toThrow(
      'Invalid credentials'
    );
  });

  it('should throw an error for an invalid password', async () => {
    await expect(loginUser('login@example.com', 'wrongpassword')).rejects.toThrow(
      'Invalid credentials'
    );
  });
});