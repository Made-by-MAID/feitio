import type { ReactElement } from 'react';
import { Icon } from './Icon.tsx';

export type StepState = 'done' | 'current' | 'upcoming' | 'error';

export interface Step {
  label: string;
  state: StepState;
  /** What happened or what is missing: "Feito", a date, the reason it failed. */
  detail?: string;
}

export interface StepperProps {
  /** The process's name: "Etapas do post". */
  label: string;
  steps: Step[];
  /** down: a timeline, with the detail of each step. */
  orientation?: 'down';
  /** The words of each state, for screen readers. */
  stateLabels?: Partial<Record<StepState, string>>;
  sprite?: string;
}

/** Stepper: the fixed steps of a process and where it is now; the current one has the orange ring. */
export function Stepper({
  label,
  steps,
  orientation,
  stateLabels = {},
  sprite,
}: StepperProps): ReactElement {
  const words = {
    done: 'feito',
    current: 'agora',
    upcoming: 'a fazer',
    error: 'falhou',
    ...stateLabels,
  };
  return (
    <ol className="feitio-stepper" aria-label={label} data-orientation={orientation}>
      {steps.map((step, index) => (
        <li
          key={step.label}
          data-state={step.state}
          aria-current={step.state === 'current' ? 'step' : undefined}
        >
          <span className="mark" aria-hidden="true">
            {step.state === 'done' ? (
              <Icon name="check" sprite={sprite} />
            ) : step.state === 'error' ? (
              '!'
            ) : (
              String(index + 1)
            )}
          </span>
          <span className="text">
            <span className="name">
              {step.label}
              <span className="feitio-visually-hidden"> ({words[step.state]})</span>
            </span>
            {step.detail && <span className="detail">{step.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
