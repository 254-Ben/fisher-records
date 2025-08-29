import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Flex, Heading, Text, Avatar, Badge } from '@radix-ui/themes'
import { getFisherByPublicId } from '../lib/api'

export default function VerifyFisher() {
  const { publicId } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getFisherByPublicId(publicId)
      .then((d) => { if (!cancelled) setData(d) })
      .catch((e) => { if (!cancelled) setError(e?.error || 'Not found') })
    return () => { cancelled = true }
  }, [publicId])

  if (error) return <Text color="red">{String(error)}</Text>
  if (!data) return <Text>Loading…</Text>

  const expired = new Date(data.expirationDate) < new Date()

  return (
    <Card size="4" className="max-w-xl mx-auto w-full">
      <Flex direction="column" gap="4">
        <Heading size="6">Fisher ID</Heading>
        <Flex align="center" gap="3">
          <Avatar
            size="5"
            radius="full"
            fallback={data.fullName?.[0]?.toUpperCase() || '?'}
            src={data.photoUrl ? `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}${data.photoUrl}` : undefined}
          />
          <div className="space-y-1">
            <Heading size="5">{data.fullName}</Heading>
            <Text as="div">License: {data.licenseNumber}</Text>
            <Text as="div">Region: {data.region}</Text>
            <Text as="div">Expires: {new Date(data.expirationDate).toLocaleDateString()}</Text>
            <div className="flex gap-2 flex-wrap mt-2">
              {(data.endorsements || []).map((e) => (
                <Badge key={e} color="indigo">{e}</Badge>
              ))}
            </div>
          </div>
        </Flex>
        <div>
          <Badge color={expired ? 'red' : 'green'}>{expired ? 'Expired' : 'Active'}</Badge>
        </div>
        <Text color="gray">Public ID: {data.publicId}</Text>
      </Flex>
    </Card>
  )
}
