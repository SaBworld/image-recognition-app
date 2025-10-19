# Contributing Guide

Thank you for your interest in contributing to the Image Recognition App! This guide will help you get started.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on collaboration
- Help maintain code quality

## Development Setup

1. **Fork and Clone**:

   ```bash
   git clone https://github.com/yourusername/image-recognition-app.git
   cd image-recognition-app
   ```

2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Set Up Environment**:

   ```bash
   cp .env.example .env.local
   # Add your API keys to .env.local
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Code Style Guidelines

### TypeScript

- Use TypeScript for all new files
- Define explicit types for function parameters and return values
- Use interfaces for object shapes
- Avoid `any` type unless absolutely necessary

```typescript
// Good
interface User {
  id: string;
  name: string;
}

function getUser(id: string): User {
  // ...
}

// Avoid
function getUser(id: any): any {
  // ...
}
```

### React Components

- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks
- Use meaningful prop names

```typescript
// Good
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export default function Button({ label, onClick, disabled }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
```

### Naming Conventions

- **Components**: PascalCase (`CameraCapture.tsx`)
- **Hooks**: camelCase with `use` prefix (`useCamera.ts`)
- **Utilities**: camelCase (`analyzeImage.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_ATTEMPTS`)
- **Interfaces/Types**: PascalCase (`GeminiAnalysisResponse`)

### File Organization

```
component-name/
├── ComponentName.tsx      # Main component
├── ComponentName.test.tsx # Tests
└── index.ts              # Exports
```

For simpler components, a single file is fine:

```
ComponentName.tsx
```

### Comments and Documentation

- Add JSDoc comments to all exported functions
- Explain "why" not "what" in comments
- Keep comments up to date with code changes

```typescript
/**
 * Analyzes an image using Gemini API and extracts object information
 * @param apiKey - Gemini API key
 * @param imageBase64 - Base64 encoded image data
 * @returns Analysis result with description and detected objects
 */
export async function analyzeImage(apiKey: string, imageBase64: string): Promise<GeminiAnalysisResponse> {
  // Implementation
}
```

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

Examples:

- `feature/add-object-highlighting`
- `fix/camera-permission-android`
- `docs/update-setup-guide`

### Commit Messages

Follow the conventional commits format:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:

```
feat(camera): add image compression before upload

fix(voice): resolve microphone permission issue on iOS

docs(readme): update API setup instructions
```

### Pull Request Process

1. **Create a Branch**:

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**:

   - Write clean, documented code
   - Follow style guidelines
   - Add tests if applicable

3. **Test Your Changes**:

   ```bash
   npm run lint
   npm run build
   ```

4. **Commit**:

   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

5. **Push**:

   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create Pull Request**:
   - Use a clear, descriptive title
   - Describe what changed and why
   - Reference any related issues
   - Add screenshots for UI changes

### Pull Request Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Tested on web browser
- [ ] Tested on iOS
- [ ] Tested on Android
- [ ] Added/updated tests

## Screenshots (if applicable)

Add screenshots here

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings or errors
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- path/to/test
```

### Writing Tests

```typescript
import { render, screen, fireEvent } from "@testing-library/react";
import Button from "./Button";

describe("Button", () => {
  it("renders with label", () => {
    render(<Button label="Click me" onClick={() => {}} />);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handleClick = jest.fn();
    render(<Button label="Click me" onClick={handleClick} />);
    fireEvent.click(screen.getByText("Click me"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

## Areas for Contribution

### High Priority

1. **Testing**: Add unit and integration tests
2. **Accessibility**: Improve screen reader support
3. **Performance**: Optimize image loading and API calls
4. **Error Handling**: Enhance error messages and recovery

### Feature Ideas

1. **Multi-Language Support**: Add i18n for different languages
2. **History Feature**: Save and browse past analyses
3. **Offline Mode**: Cache results for offline viewing
4. **Custom Prompts**: Allow users to customize AI prompts
5. **Batch Processing**: Analyze multiple images at once
6. **Export Options**: Export results as PDF or JSON

### Documentation

1. **Video Tutorials**: Create setup and usage videos
2. **API Examples**: More API usage examples
3. **Troubleshooting**: Expand troubleshooting guide
4. **Translations**: Translate docs to other languages

## API Changes

When modifying API routes:

1. **Backward Compatibility**: Try to maintain backward compatibility
2. **Versioning**: Consider API versioning for breaking changes
3. **Documentation**: Update API documentation
4. **Error Handling**: Add proper error responses
5. **Validation**: Validate all inputs

## Performance Guidelines

1. **Bundle Size**: Keep bundle size minimal
2. **Image Optimization**: Compress images when possible
3. **Code Splitting**: Use dynamic imports for large components
4. **Memoization**: Use React.memo for expensive components
5. **API Efficiency**: Minimize API calls

## Security Guidelines

1. **Never Commit Secrets**: Use environment variables
2. **Input Validation**: Validate all user inputs
3. **API Security**: Keep API keys server-side
4. **Dependencies**: Keep dependencies updated
5. **Sanitization**: Sanitize outputs to prevent XSS

## Getting Help

- **Issues**: Check existing issues or create a new one
- **Discussions**: Use GitHub Discussions for questions
- **Documentation**: Review README, SETUP, and ARCHITECTURE docs
- **Code Review**: Request reviews from maintainers

## Recognition

Contributors will be recognized in:

- README.md contributors section
- Release notes
- Project documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to open an issue with the `question` label or start a discussion.

Thank you for contributing! 🎉
