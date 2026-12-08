import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideImage, lucideMessageSquare, lucidePin } from '@ng-icons/lucide';
import { AppAvatar, formatDate, formatTime } from '@nova/app';
import type { Ticket } from '@nova/core/tickets';
import { equipo } from './ticket.columns';

/* Celdas de la lista: lo que se busca arriba y, debajo en gris, lo que lo ubica. Así sobran columnas. */

@Component({
  selector: 'nv-ticket-celda-titulo',
  imports: [NgIcon],
  providers: [provideIcons({ lucideImage, lucideMessageSquare, lucidePin })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-48 flex-col gap-0.5' },
  template: `
    @let t = ticket();
    <span class="flex min-w-0 items-center gap-1.5 font-medium">
      @if (t.fijado) {
        <ng-icon name="lucidePin" class="text-primary shrink-0" aria-label="Fijado" />
      }
      <span class="line-clamp-2">{{ t.titulo || 'Sin título' }}</span>
    </span>
    <span class="text-muted-foreground flex flex-wrap items-center gap-x-2.5 text-xs">
      <span class="tabular-nums">#{{ t.id }}</span>
      @if (etiquetas(); as texto) {
        <span>{{ texto }}</span>
      }
      @if (t.totalComentarios) {
        <span class="flex items-center gap-1 tabular-nums"><ng-icon name="lucideMessageSquare" aria-label="Comentarios" />{{ t.totalComentarios }}</span>
      }
      @if (t.totalImagenes) {
        <span class="flex items-center gap-1 tabular-nums"><ng-icon name="lucideImage" aria-label="Imágenes" />{{ t.totalImagenes }}</span>
      }
    </span>
  `,
})
export class CeldaTitulo {
  readonly ticket = input.required<Ticket>();
  protected readonly etiquetas = computed(() => this.ticket().etiquetas.map((e) => e.nombre).join(' · '));
}

@Component({
  selector: 'nv-ticket-celda-cliente',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-0.5' },
  template: `
    @if (ticket().cliente; as c) {
      <span>{{ c.nombre }}</span>
      @if (c.sector) {
        <span class="text-muted-foreground text-xs">{{ c.sector.nombre }}</span>
      }
    } @else {
      <span class="text-muted-foreground">—</span>
    }
  `,
})
export class CeldaCliente {
  readonly ticket = input.required<Ticket>();
}

@Component({
  selector: 'nv-ticket-celda-equipo',
  imports: [AppAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-2' },
  template: `
    @if (persona(); as p) {
      <app-avatar size="sm" [name]="p.nombre" [src]="p.avatarUrl" />
      <span>{{ texto() }}</span>
    } @else {
      <span class="text-muted-foreground">Sin asignar</span>
    }
  `,
})
export class CeldaEquipo {
  readonly ticket = input.required<Ticket>();
  protected readonly persona = computed(() => this.ticket().tecnico ?? this.ticket().apoyos[0] ?? null);
  protected readonly texto = computed(() => equipo(this.ticket()));
}

@Component({
  selector: 'nv-ticket-celda-fecha',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-0.5 whitespace-nowrap tabular-nums' },
  template: `
    <span>{{ dia() }}</span>
    @if (hora()) {
      <span class="text-muted-foreground text-xs">{{ momento() }}</span>
    }
  `,
})
export class CeldaFecha {
  readonly fecha = input.required<string>();
  readonly hora = input(false);
  protected readonly dia = computed(() => formatDate(this.fecha()));
  protected readonly momento = computed(() => formatTime(this.fecha()));
}
