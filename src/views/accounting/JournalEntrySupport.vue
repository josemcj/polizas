<script setup>
import { formatCurrency } from '@/utils/journalEntries/journalEntries';

const props = defineProps({ payload: { type: Object, required: true } })
const payment = ref(null)
const fuels = computed(() => props.payload.combustibles.detalle)
const payments = computed(() => [...new Set(fuels.value.map(item => item.tipopago))])
const filtered = computed(() => fuels.value.filter(item => !payment.value || item.tipopago === payment.value))
const decimal = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
const fuelColumns = ['litros', 'precio', 'subtotal', 'iva', 'ieps', 'total', 'jarreo', 'consignacion']
const formatFuel = (key, value) => ['litros', 'jarreo', 'consignacion'].includes(key) ? decimal.format(value) : formatCurrency(value)
</script>

<template>
  <section>
    <h2 class="text-h5 mb-3">Detalle de soporte</h2>
    <VExpansionPanels multiple variant="accordion">
      <VExpansionPanel title="Combustibles">
        <VExpansionPanelText>
          <VSelect
            v-model="payment"
            label="Tipo de pago"
            placeholder="Todos"
            :items="payments"
            clearable
            hide-details
            class="mb-4"
          />
          <VTable v-if="filtered.length" density="compact">
            <thead>
              <tr>
                <th v-for="label in ['Producto', 'Pago', 'Litros', 'Precio', 'Subtotal', 'IVA', 'IEPS', 'Total', 'Jarreo', 'Consignación']" :key="label" scope="col">
                  {{ label }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in filtered" :key="index">
                <td>{{ item.producto }}</td><td>{{ item.tipopago }}</td>
                <td v-for="key in fuelColumns" :key="key">{{ formatFuel(key, item[key]) }}</td>
              </tr>
            </tbody>
            <tfoot v-if="!payment">
              <tr class="font-weight-bold">
                <th colspan="2" scope="row">Total del corte</th>
                <td v-for="key in fuelColumns" :key="key">
                  {{ key === 'precio' ? '—' : formatFuel(key, payload.combustibles.totales[key]) }}
                </td>
              </tr>
            </tfoot>
          </VTable>
          <p v-else>Sin ventas de combustible.</p>
        </VExpansionPanelText>
      </VExpansionPanel>

      <VExpansionPanel title="Crédito por cliente">
        <VExpansionPanelText>
          <p v-if="!payload.credito.clientes.length">Sin ventas a crédito.</p>
          <template v-else>
            <p>Total a crédito · {{ formatCurrency(payload.credito.totales.total) }}</p>
            <details v-for="client in payload.credito.clientes" :key="client.numeroCliente">
              <summary>
                {{ client.nombreCliente }} (#{{ client.numeroCliente }}) · {{ formatCurrency(client.totales.total) }}
              </summary>
              <VTable density="compact">
                <thead>
                  <tr><th>Producto</th><th>Cantidad</th><th>IVA</th><th>IEPS</th><th>Total</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(product, index) in client.productos" :key="index">
                    <td>{{ product.descripcion }} ({{ product.codigoProducto }})</td>
                    <td>{{ decimal.format(product.cantidad) }}</td>
                    <td>{{ formatCurrency(product.iva) }}</td>
                    <td>{{ formatCurrency(product.ieps) }}</td>
                    <td>{{ formatCurrency(product.total) }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="font-weight-bold">
                    <th scope="row">Total</th>
                    <td>{{ decimal.format(client.totales.cantidad) }}</td>
                    <td>{{ formatCurrency(client.totales.iva) }}</td>
                    <td>{{ formatCurrency(client.totales.ieps) }}</td>
                    <td>{{ formatCurrency(client.totales.total) }}</td>
                  </tr>
                </tfoot>
              </VTable>
            </details>
          </template>
        </VExpansionPanelText>
      </VExpansionPanel>

      <VExpansionPanel title="Productos">
        <VExpansionPanelText>
          <VTable v-if="payload.productos.detalle.length" density="compact">
            <thead><tr><th>Producto</th><th>Unidades</th><th>Total</th></tr></thead>
            <tbody>
              <tr v-for="item in payload.productos.detalle" :key="item.producto">
                <td>{{ item.producto }}</td><td>{{ item.unidades }}</td><td>{{ formatCurrency(item.total) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-weight-bold">
                <th scope="row">Total</th>
                <td>{{ payload.productos.totales.unidades }}</td>
                <td>{{ formatCurrency(payload.productos.totales.total) }}</td>
              </tr>
            </tfoot>
          </VTable>
          <p v-else>Sin productos registrados.</p>
        </VExpansionPanelText>
      </VExpansionPanel>

      <VExpansionPanel title="Vales">
        <VExpansionPanelText>
          <VTable v-if="payload.vales.detalle.length" density="compact">
            <thead><tr><th>Tipo</th><th>Tarjeta</th><th>Isla</th><th>Corte</th><th>Fecha</th><th>Importe</th></tr></thead>
            <tbody>
              <tr v-for="(item, index) in payload.vales.detalle" :key="index">
                <td>{{ item.tipo }}</td><td>{{ item.tarjeta }} ({{ item.codigoTarjeta }})</td>
                <td>{{ item.numeroIsla }}</td><td>{{ item.numeroCorte }}</td>
                <td>{{ dateTime.format(new Date(item.fechaCorte)) }}</td><td>{{ formatCurrency(item.importe) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-weight-bold"><th colspan="5" scope="row">Total</th><td>{{ formatCurrency(payload.vales.totales.importe) }}</td></tr>
            </tfoot>
          </VTable>
          <p v-else>Sin vales registrados.</p>
        </VExpansionPanelText>
      </VExpansionPanel>

      <VExpansionPanel title="Ajustes">
        <VExpansionPanelText>
          <div>Jarreo · {{ decimal.format(payload.ajustes.jarreosPor) }} %</div>
          <div>Consignación · {{ decimal.format(payload.ajustes.consignacionPor) }} %</div>
        </VExpansionPanelText>
      </VExpansionPanel>
    </VExpansionPanels>
  </section>
</template>

<style scoped>
summary {
  cursor: pointer;
  font-weight: 500;
  padding-block: 12px;
}

section,
details,
.v-expansion-panel { min-inline-size: 0; }
</style>
