import { Link } from 'react-router-dom'
import { Card, Flex, Heading, Text, Button } from '@radix-ui/themes'

export default function Home() {
  return (
    <Flex direction="column" gap="4">
      <Heading size="5">Welcome</Heading>
      <Text>Manage digital fisher IDs. Create new IDs or verify an existing public ID.</Text>
      <Flex gap="3" wrap="wrap">
        <Card size="3" className="max-w-sm">
          <Flex direction="column" gap="2">
            <Heading size="4">Create Fisher</Heading>
            <Text>Register a new fisher and generate a public verification link.</Text>
            <div>
              <Button asChild>
                <Link to="/new">Get started</Link>
              </Button>
            </div>
          </Flex>
        </Card>
        <Card size="3" className="max-w-sm">
          <Flex direction="column" gap="2">
            <Heading size="4">Verify Fisher</Heading>
            <Text>Open a verification page using the fisher's public ID.</Text>
            <div>
              <Button variant="outline" asChild>
                <Link to="/verify/demo-public-id">Try demo</Link>
              </Button>
            </div>
          </Flex>
        </Card>
      </Flex>
    </Flex>
  )
}
