import { Html, Head, Body, Container, Text, Button, Preview, Heading, Hr } from '@react-email/components'
import * as React from 'react'

const main = {
  backgroundColor: '#0A0A0F',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  color: '#FAFAFA',
}

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  width: '580px',
  maxWidth: '100%',
}

const heading = {
  fontSize: '24px',
  lineHeight: '1.3',
  fontWeight: '700',
  color: '#FAFAFA',
}

const text = {
  fontSize: '16px',
  lineHeight: '24px',
  color: '#A0A0AA',
}

const button = {
  backgroundColor: '#00C896',
  borderRadius: '4px',
  color: '#0A0A0F',
  fontSize: '16px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: '100%',
  padding: '12px',
  fontWeight: '600',
  marginTop: '20px',
}

const hr = {
  borderColor: '#222228',
  margin: '20px 0',
}

export function WelcomeEmail({ name }: { name: string }) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to ImpactGolf, {name}!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Welcome to ImpactGolf ⛳️</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>
            Thank you for joining our platform. Your journey to transforming your golf scores into global impact starts now. Don&apos;t forget to select your favorite charity and choose a subscription plan to unlock the monthly draws!
          </Text>
          <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`}>
            Go to Dashboard
          </Button>
          <Hr style={hr} />
          <Text style={{ ...text, fontSize: '12px' }}>ImpactGolf Charity Platform</Text>
        </Container>
      </Body>
    </Html>
  )
}

export function SubscriptionEmail({ name, plan }: { name: string; plan: string }) {
  return (
    <Html>
      <Head />
      <Preview>Your {plan} subscription is active!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Subscription Confirmed</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>
            Your {plan} subscription is now active! A minimum of 10% of your contribution is directly allocated to your chosen charity.
          </Text>
          <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/scores`}>
            Log Your First Score
          </Button>
        </Container>
      </Body>
    </Html>
  )
}

export function DrawResultsEmail({ won, amount }: { won: boolean; amount?: number }) {
  return (
    <Html>
      <Head />
      <Preview>{won ? 'You won the draw!' : 'Draw Results Published'}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>{won ? 'Congratulations!' : 'Monthly Draw Results'}</Heading>
          {won ? (
            <Text style={{ ...text, color: '#00C896', fontWeight: 'bold' }}>
              You matched our monthly draw numbers and won ${amount?.toFixed(2)}!
            </Text>
          ) : (
            <Text style={text}>
              The monthly draw results are in. Unfortunately, you didn&apos;t match the numbers this time. 
              However, your contribution still made a huge difference to your charity.
            </Text>
          )}
          <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/draws`}>
            View Full Draw Details
          </Button>
        </Container>
      </Body>
    </Html>
  )
}

export function VerificationEmail({ status, notes }: { status: 'approved' | 'rejected', notes?: string }) {
  return (
    <Html>
      <Head />
      <Preview>Winnings Verification Update</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Verification {status.charAt(0).toUpperCase() + status.slice(1)}</Heading>
          <Text style={text}>
            Your winnings proof submission has been {status} by our admin team.
          </Text>
          {status === 'rejected' && notes && (
            <Text style={{ ...text, color: '#EF4444' }}>Reason: {notes}</Text>
          )}
          <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings`}>
            Check Dashboard
          </Button>
        </Container>
      </Body>
    </Html>
  )
}

export function PaymentFailedEmail({ name }: { name: string }) {
  return (
    <Html>
      <Head />
      <Preview>Action Required: Payment Failed</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Payment Failed</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>
            Unfortunately, your most recent subscription payment failed. Please update your billing details 
            to ensure you remain eligible for the monthly draws and continue supporting your charity.
          </Text>
          <Button style={button} href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`}>
            Update Billing Info
          </Button>
        </Container>
      </Body>
    </Html>
  )
}
