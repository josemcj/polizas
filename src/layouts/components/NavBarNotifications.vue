<script setup>
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar5 from '@images/avatars/avatar-5.png'
import paypal from '@images/cards/paypal-rounded.png'

const notifications = ref([
  {
    id: 1,
    img: avatar4,
    title: 'Felicitaciones Laura! 🎉',
    subtitle: 'Ganaste el distintivo de superventas del mes',
    time: 'Hoy',
    isSeen: true,
  },
  {
    id: 2,
    text: 'Miguel Escobedo',
    title: 'Nuevo usuario registrado.',
    subtitle: 'Hace 5 horas',
    time: 'Ayer',
    isSeen: false,
  },
  {
    id: 3,
    img: avatar5,
    title: 'Nuevos mensajes 👋🏻',
    subtitle: 'Tienes 10 mensajes sin leer de tu equipo de soporte',
    time: '11 de agosto',
    isSeen: true,
  },
  {
    id: 4,
    img: paypal,
    title: 'PayPal',
    subtitle: 'Pago recibido',
    time: '25 Mayo',
    isSeen: false,
    color: 'error',
  },
  {
    id: 5,
    img: avatar3,
    title: 'Orden recibida 📦',
    subtitle: 'Nueva orden de Cristian Hurtado por $129.99',
    time: '19 Marzo',
    isSeen: true,
  },
])

const removeNotification = notificationId => {
  notifications.value.forEach((item, index) => {
    if (notificationId === item.id)
      notifications.value.splice(index, 1)
  })
}

const markRead = notificationId => {
  notifications.value.forEach(item => {
    notificationId.forEach(id => {
      if (id === item.id)
        item.isSeen = true
    })
  })
}

const markUnRead = notificationId => {
  notifications.value.forEach(item => {
    notificationId.forEach(id => {
      if (id === item.id)
        item.isSeen = false
    })
  })
}

const handleNotificationClick = notification => {
  if (!notification.isSeen)
    markRead([notification.id])
}
</script>

<template>
  <Notifications
    :notifications="notifications"
    @remove="removeNotification"
    @read="markRead"
    @unread="markUnRead"
    @click:notification="handleNotificationClick"
  />
</template>
