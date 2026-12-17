import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Send,
  Calendar,
  SearchCheck,
  BarChart3,
  Lightbulb,
  Car,
  Users,
  AlertCircle
} from 'lucide-react';
import { useData } from '../../context/DataContext';

export const CreateItemModal = ({ isOpen, onClose, defaultTab = 'poll' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    createPoll,
    submitSuggestion,
    reportLostFound,
    postTravelRide,
    createEvent,
    createGroup
  } = useData();

  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '', '']);

  const [sugTitle, setSugTitle] = useState('');
  const [sugCategory, setSugCategory] = useState('Campus Infrastructure');
  const [sugContent, setSugContent] = useState('');

  const [lfType, setLfType] = useState('Lost');
  const [lfTitle, setLfTitle] = useState('');
  const [lfCategory, setLfCategory] = useState('Electronics');
  const [lfLocation, setLfLocation] = useState('');
  const [lfDesc, setLfDesc] = useState('');

  const [rideType, setRideType] = useState('Offering Ride');
  const [rideFrom, setRideFrom] = useState('');
  const [rideTo, setRideTo] = useState('');
  const [rideDate, setRideDate] = useState('');
  const [rideTime, setRideTime] = useState('');
  const [rideVehicle, setRideVehicle] = useState('Car');
  const [rideSeats, setRideSeats] = useState('3');
  const [rideFare, setRideFare] = useState('₹50 Fuel Split');
  const [rideNotes, setRideNotes] = useState('');

  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState('Technical');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventPrize, setEventPrize] = useState('');
  const [eventDesc, setEventDesc] = useState('');

  const [groupName, setGroupName] = useState('');
  const [groupType, setGroupType] = useState('Public');
  const [groupCategory, setGroupCategory] = useState('Academic');
  const [groupDesc, setGroupDesc] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setFormError('');
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const resetForms = () => {
    setPollQuestion('');
    setPollOptions(['', '', '']);
    setSugTitle('');
    setSugContent('');
    setLfTitle('');
    setLfLocation('');
    setLfDesc('');
    setRideFrom('');
    setRideTo('');
    setRideDate('');
    setRideTime('');
    setRideNotes('');
    setEventTitle('');
    setEventDate('');
    setEventTime('');
    setEventVenue('');
    setEventPrize('');
    setEventDesc('');
    setGroupName('');
    setGroupDesc('');
    setFormError('');
  };

  const handleClose = () => {
    if (submitting) return;
    setFormError('');
    onClose();
  };

  const handlePollOptionChange = (index, value) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (activeTab === 'poll') {
      const validOptions = pollOptions.map(o => o.trim()).filter(Boolean);
      if (!pollQuestion.trim()) {
        setFormError('Please enter a poll question.');
        return;
      }
      if (validOptions.length < 2) {
        setFormError('Please provide at least two non-empty poll options.');
        return;
      }
    } else if (activeTab === 'suggestion') {
      if (!sugTitle.trim() || !sugContent.trim()) {
        setFormError('Please enter both a suggestion title and explanation.');
        return;
      }
    } else if (activeTab === 'lostfound') {
      if (!lfTitle.trim() || !lfLocation.trim() || !lfDesc.trim()) {
        setFormError('Please fill in item title, campus location, and description.');
        return;
      }
    } else if (activeTab === 'travel') {
      if (!rideFrom.trim() || !rideTo.trim() || !rideTime.trim()) {
        setFormError('Please provide pickup, destination, and departure time.');
        return;
      }
    } else if (activeTab === 'event') {
      if (!eventTitle.trim() || !eventVenue.trim() || !eventDate || !eventTime.trim() || !eventDesc.trim()) {
        setFormError('Please fill in event title, venue, date, time, and description.');
        return;
      }
    } else if (activeTab === 'group') {
      if (!groupName.trim() || !groupDesc.trim()) {
        setFormError('Please provide both a group name and description.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (activeTab === 'poll') {
        const validOptions = pollOptions.map(o => o.trim()).filter(Boolean);
        await createPoll({ question: pollQuestion.trim(), options: validOptions });
      } else if (activeTab === 'suggestion') {
        await submitSuggestion({ title: sugTitle.trim(), category: sugCategory, content: sugContent.trim() });
      } else if (activeTab === 'lostfound') {
        await reportLostFound({ type: lfType, title: lfTitle.trim(), category: lfCategory, location: lfLocation.trim(), description: lfDesc.trim() });
      } else if (activeTab === 'travel') {
        await postTravelRide({
          type: rideType,
          from: rideFrom.trim(),
          to: rideTo.trim(),
          date: rideDate.trim() || 'Today',
          time: rideTime.trim(),
          vehicleType: rideVehicle,
          totalSeats: rideSeats,
          farePerPerson: rideFare.trim() || 'Fuel Split',
          notes: rideNotes.trim()
        });
      } else if (activeTab === 'event') {
        await createEvent({
          title: eventTitle.trim(),
          category: eventCategory,
          date: eventDate,
          time: eventTime.trim(),
          venue: eventVenue.trim(),
          prizePool: eventPrize.trim(),
          description: eventDesc.trim()
        });
      } else if (activeTab === 'group') {
        await createGroup({ name: groupName.trim(), type: groupType, category: groupCategory, description: groupDesc.trim() });
      }

      resetForms();
      onClose();
    } catch (err) {
      setFormError(err.message || 'Could not publish item. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-card" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Add to Campus Portal</h3>
          <button type="button" className="icon-btn" onClick={handleClose} style={{ width: '32px', height: '32px' }} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '6px', padding: '12px 20px', background: 'var(--bg-surface-subtle)', borderBottom: '1px solid var(--border-subtle)', overflowX: 'auto' }}>
          {[
            { id: 'poll', label: 'Poll', icon: BarChart3 },
            { id: 'suggestion', label: 'Suggestion', icon: Lightbulb },
            { id: 'lostfound', label: 'Lost & Found', icon: SearchCheck },
            { id: 'travel', label: 'Carpool', icon: Car },
            { id: 'event', label: 'Event', icon: Calendar },
            { id: 'group', label: 'Study Group', icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFormError('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? 'var(--btn-primary-bg)' : 'var(--bg-surface)',
                  color: isActive ? 'var(--btn-primary-text)' : 'var(--text-muted)',
                  border: isActive ? '1px solid var(--btn-primary-bg)' : '1px solid var(--border-subtle)',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer'
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {formError && (
              <div className="auth-alert auth-alert-error" role="alert" style={{ marginBottom: '14px' }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{formError}</span>
              </div>
            )}
            {activeTab === 'poll' && (
              <>
                <div className="form-group">
                  <label className="form-label">Poll Question</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Should the library open 24/7 during exam weeks?"
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Poll Options (Min 2)</label>
                  {pollOptions.map((opt, i) => (
                    <input
                      key={i}
                      type="text"
                      className="form-input"
                      style={{ marginBottom: '8px' }}
                      placeholder={`Option ${i + 1}`}
                      value={opt}
                      onChange={(e) => handlePollOptionChange(i, e.target.value)}
                      required={i < 2}
                    />
                  ))}
                  {pollOptions.length < 5 && (
                    <button
                      type="button"
                      onClick={handleAddPollOption}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '0.78rem' }}
                    >
                      <Plus size={14} /> Add Option
                    </button>
                  )}
                </div>
              </>
            )}

            {activeTab === 'suggestion' && (
              <>
                <div className="form-group">
                  <label className="form-label">Suggestion Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Install water dispenser on 3rd floor of CS Block"
                    value={sugTitle}
                    onChange={(e) => setSugTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={sugCategory}
                    onChange={(e) => setSugCategory(e.target.value)}
                  >
                    <option value="Campus Infrastructure">Campus Infrastructure</option>
                    <option value="Cafeteria & Mess">Cafeteria & Mess</option>
                    <option value="Library">Library</option>
                    <option value="Hostel Life">Hostel Life</option>
                    <option value="Academics & Labs">Academics & Labs</option>
                    <option value="Transport & Parking">Transport & Parking</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Detailed Explanation (Anonymous)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe the issue and how your suggestion will help students..."
                    value={sugContent}
                    onChange={(e) => setSugContent(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'lostfound' && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Listing Type</label>
                    <select
                      className="form-select"
                      value={lfType}
                      onChange={(e) => setLfType(e.target.value)}
                    >
                      <option value="Lost">I Lost Something</option>
                      <option value="Found">I Found Something</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Item Category</label>
                    <select
                      className="form-select"
                      value={lfCategory}
                      onChange={(e) => setLfCategory(e.target.value)}
                    >
                      <option value="Electronics">Electronics & Gadgets</option>
                      <option value="ID Cards & Documents">ID Cards & Documents</option>
                      <option value="Keys">Keys</option>
                      <option value="Books & Notebooks">Books & Notebooks</option>
                      <option value="Personal Items">Bags & Bottles</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Item Name / Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Casio Scientific Calculator with sticker"
                    value={lfTitle}
                    onChange={(e) => setLfTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Campus Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Lecture Hall 104, 2nd row"
                    value={lfLocation}
                    onChange={(e) => setLfLocation(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description & Identification Details</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Provide details to verify ownership or describe unique markings..."
                    value={lfDesc}
                    onChange={(e) => setLfDesc(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'travel' && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-select" value={rideType} onChange={(e) => setRideType(e.target.value)}>
                      <option value="Offering Ride">Offering Ride / Carpool</option>
                      <option value="Looking for Ride">Looking for Ride</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Vehicle</label>
                    <select className="form-select" value={rideVehicle} onChange={(e) => setRideVehicle(e.target.value)}>
                      <option value="Car">Car</option>
                      <option value="Shared Cab">Shared Cab (Uber/Ola)</option>
                      <option value="Bike">Bike / Scooter</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">From</label>
                    <input type="text" className="form-input" placeholder="e.g. Campus Gate 1" value={rideFrom} onChange={(e) => setRideFrom(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">To</label>
                    <input type="text" className="form-input" placeholder="e.g. Botanical Garden Metro" value={rideTo} onChange={(e) => setRideTo(e.target.value)} required />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Travel Date</label>
                    <input type="text" className="form-input" placeholder="e.g. Tomorrow / Oct 28" value={rideDate} onChange={(e) => setRideDate(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Departure Time</label>
                    <input type="text" className="form-input" placeholder="e.g. 5:30 PM" value={rideTime} onChange={(e) => setRideTime(e.target.value)} required />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Seats Available</label>
                    <input type="number" min="1" max="6" className="form-input" value={rideSeats} onChange={(e) => setRideSeats(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fare Split</label>
                    <input type="text" className="form-input" placeholder="e.g. ₹40 fuel split" value={rideFare} onChange={(e) => setRideFare(e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Notes (Optional)</label>
                  <input type="text" className="form-input" placeholder="e.g. AC car, pickup from Gate 1" value={rideNotes} onChange={(e) => setRideNotes(e.target.value)} />
                </div>
              </>
            )}

            {activeTab === 'event' && (
              <>
                <div className="form-group">
                  <label className="form-label">Event Title</label>
                  <input type="text" className="form-input" placeholder="e.g. AI Robotics Workshop 2026" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} required />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={eventCategory} onChange={(e) => setEventCategory(e.target.value)}>
                      <option value="Technical">Technical</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Sports">Sports</option>
                      <option value="Academic">Academic</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Venue</label>
                    <input type="text" className="form-input" placeholder="e.g. Main Auditorium" value={eventVenue} onChange={(e) => setEventVenue(e.target.value)} required />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input type="date" className="form-input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time</label>
                    <input type="text" className="form-input" placeholder="e.g. 10:00 AM - 4:00 PM" value={eventTime} onChange={(e) => setEventTime(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Prizes / Perks (Optional)</label>
                  <input type="text" className="form-input" placeholder="e.g. ₹25,000 Prize Pool + Certificates" value={eventPrize} onChange={(e) => setEventPrize(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" placeholder="Event overview, eligibility, schedule..." value={eventDesc} onChange={(e) => setEventDesc(e.target.value)} required />
                </div>
              </>
            )}

            {activeTab === 'group' && (
              <>
                <div className="form-group">
                  <label className="form-label">Group Name</label>
                  <input type="text" className="form-input" placeholder="e.g. Machine Learning Paper Discussion" value={groupName} onChange={(e) => setGroupName(e.target.value)} required />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Privacy</label>
                    <select className="form-select" value={groupType} onChange={(e) => setGroupType(e.target.value)}>
                      <option value="Public">Public (Anyone can join)</option>
                      <option value="Private">Private (Approval required)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={groupCategory} onChange={(e) => setGroupCategory(e.target.value)}>
                      <option value="Academic">Academic</option>
                      <option value="Project">Project / Hackathon</option>
                      <option value="Hostel">Hostel Block</option>
                      <option value="Fitness">Fitness & Sports</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Group Purpose & Description</label>
                  <textarea className="form-textarea" placeholder="What will this group discuss or organize?" value={groupDesc} onChange={(e) => setGroupDesc(e.target.value)} required />
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              <span>{submitting ? 'Publishing...' : 'Publish to UniLink'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
