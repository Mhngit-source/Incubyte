import { registerUser } from './auth.service';
import { prisma } from '../../config/db';

describe('Auth Service - Register', () => {
  beforeEach(async () => {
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