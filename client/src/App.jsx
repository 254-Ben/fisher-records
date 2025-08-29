import { Routes, Route, Link } from 'react-router-dom'
import { Container, Flex, Button, Heading } from '@radix-ui/themes'
import './App.css'
import Home from './pages/Home'
import CreateFisher from './pages/CreateFisher'
import VerifyFisher from './pages/VerifyFisher'

function App() {
  return (
    <Container size="3" className="min-h-screen py-6">
      <Flex direction="column" gap="4">
        <nav className="flex items-center justify-between">
          <Heading size="6">Digital Fisher ID</Heading>
          <div className="flex gap-2">
            <Button asChild>
              <Link to="/">Home</Link>
            </Button>
            <Button asChild>
              <Link to="/new">Create</Link>
            </Button>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<CreateFisher />} />
          <Route path="/verify/:publicId" element={<VerifyFisher />} />
        </Routes>
      </Flex>
    </Container>
  )
}

export default App
