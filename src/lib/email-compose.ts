interface EmailComposeParams {
   fromEmail?: string
   to: string
   subject?: string
   body?: string
}

export function buildEmailComposeUrl(params: EmailComposeParams) {
   const domain = params.fromEmail?.split('@')[1]?.trim().toLowerCase() ?? ''
   const subject = params.subject ?? ''
   const body = params.body ?? ''

   if (domain === 'gmail.com' || domain === 'googlemail.com') {
      const query = new URLSearchParams({
         view: 'cm',
         fs: '1',
         to: params.to,
         su: subject,
         body
      })

      return `https://mail.google.com/mail/?${query.toString()}`
   }

   if (domain === 'outlook.com' || domain === 'hotmail.com' || domain === 'live.com' || domain === 'msn.com') {
      const query = new URLSearchParams({
         to: params.to,
         subject,
         body
      })

      return `https://outlook.live.com/mail/0/deeplink/compose?${query.toString()}`
   }

   const queryParams = [
      subject !== '' ? `subject=${encodeURIComponent(subject)}` : '',
      body !== '' ? `body=${encodeURIComponent(body)}` : ''
   ].filter((param) => param !== '')

   if (queryParams.length === 0) return `mailto:${encodeURIComponent(params.to)}`

   return `mailto:${encodeURIComponent(params.to)}?${queryParams.join('&')}`
}
