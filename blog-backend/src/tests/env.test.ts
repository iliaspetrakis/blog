describe('Environment Check', () => {
  it('should have JWT_SECRET configured', () => {
    console.log('JWT_SECRET:', process.env.JWT_SECRET);
    console.log('NODE_ENV:', process.env.NODE_ENV);
    expect(process.env.JWT_SECRET).toBeDefined();
    expect(process.env.JWT_SECRET).not.toBe('');
  });
});