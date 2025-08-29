import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flex, TextField, Button, Heading, Text, Select, Card } from '@radix-ui/themes'
import { createFisher, uploadPhoto } from '../lib/api'

export default function CreateFisher() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    licenseNumber: '',
    expirationDate: '',
    region: '',
    endorsements: '',
  })
  const [photo, setPhoto] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const payload = {
        fullName: form.fullName,
        licenseNumber: form.licenseNumber,
        expirationDate: form.expirationDate,
        region: form.region,
        endorsements: form.endorsements
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }
      const created = await createFisher(payload)
      if (photo) {
        await uploadPhoto(created._id, photo)
      }
      navigate(`/verify/${created.publicId}`)
    } catch (err) {
      setError(err?.error || 'Failed to create')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card size="3">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Heading size="5">Create Fisher</Heading>
        {error && <Text color="red">{String(error)}</Text>}
        <Flex direction="column" gap="3">
          <label className="space-y-1">
            <Text as="div">Full name</Text>
            <TextField.Input value={form.fullName} onChange={handleChange('fullName')} required />
          </label>
          <label className="space-y-1">
            <Text as="div">License number</Text>
            <TextField.Input value={form.licenseNumber} onChange={handleChange('licenseNumber')} required />
          </label>
          <label className="space-y-1">
            <Text as="div">Expiration date</Text>
            <TextField.Input type="date" value={form.expirationDate} onChange={handleChange('expirationDate')} required />
          </label>
          <label className="space-y-1">
            <Text as="div">Region</Text>
            <TextField.Input value={form.region} onChange={handleChange('region')} required />
          </label>
          <label className="space-y-1">
            <Text as="div">Endorsements (comma separated)</Text>
            <TextField.Input value={form.endorsements} onChange={handleChange('endorsements')} />
          </label>
          <label className="space-y-1">
            <Text as="div">Photo (optional)</Text>
            <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
          </label>
        </Flex>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating…' : 'Create'}
        </Button>
      </form>
    </Card>
  )
}
