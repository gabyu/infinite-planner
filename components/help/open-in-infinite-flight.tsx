import { Step, Steps } from "@/components/help/steps"

// The steps inside the Infinite Flight app are the same on every device. `file` says where the .fpl is.
export function OpenInInfiniteFlight({ file }: { file: string }) {
  return (
    <>
      <h2>Open it in Infinite Flight</h2>
      <Steps>
        <Step title="Open Infinite Flight">
          <p>Set up your flight as usual, then go to the flight plan.</p>
        </Step>
        <Step title="Choose Import">
          <p>It is the button or folder icon that loads a flight plan from a file.</p>
        </Step>
        <Step title="Select your .fpl file">
          <p>{file}</p>
        </Step>
        <Step title="Check the plan before you fly">
          <p>Look over the waypoints and altitudes, then add the runways and procedures ATC asks for.</p>
          <p>
            Infinite Flight's automatic ATC does not support custom flight plans. If you fly with it, we strongly
            recommend applying an approach from the flight plan menu in Infinite Flight.
          </p>
        </Step>
      </Steps>
    </>
  )
}
