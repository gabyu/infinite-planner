import { Step, Steps } from "@/components/help/steps"

// How to get the KML, shown by the import chapter and by each device guide so that each page stands alone.
// The menus on the trackers' sites change: keep the steps short.
export function GetKml() {
  return (
    <>
      <p>A KML file is the recorded track of one flight. Choose a flight that has landed, so the track is complete.</p>
      <p>
        <strong>FlightAware</strong> (free for completed flights)
      </p>
      <Steps>
        <Step title="Find your flight">
          <p>
            Go to <a href="https://www.flightaware.com">flightaware.com</a>, search the flight number and open a flight
            that has landed.
          </p>
        </Step>
        <Step title="Download the track">
          <p>Open its track log and choose the Google Earth (KML) download.</p>
        </Step>
      </Steps>
      <p>
        <strong>FlightRadar24</strong> (paid plan)
      </p>
      <Steps>
        <Step title="Find your flight">
          <p>
            Sign in on <a href="https://www.flightradar24.com">flightradar24.com</a>, search the flight number and open
            its history.
          </p>
        </Step>
        <Step title="Download the track">
          <p>Pick a date that has landed and choose the KML download.</p>
        </Step>
      </Steps>
      <p>
        <strong>Keep the file name as it is.</strong> The flight number is read from it.
      </p>
    </>
  )
}
